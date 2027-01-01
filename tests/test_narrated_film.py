"""Exercise the voice commands without a network, browser or paid speech."""
from contextlib import redirect_stdout, redirect_stderr
from io import StringIO
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'scripts'))
import narrated_film as film


class NarratedFilm(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.out = self.root/'.renders'
        self.out.mkdir()
        self.folder = self.root/'en'
        self.folder.mkdir()
        self.wav = self.folder/'001.wav'
        self.wav.with_suffix('.txt').write_text('One.')
        self.plan = ([dict(file=self.wav.name, text='One.')], {'letter': 2300}, 3000)
        self.enterContext(patch.object(film, 'OUT', self.out))
        self.enterContext(patch.object(film.short_voice, 'WORK', self.root))
        self.enterContext(patch.object(film.full_voice, 'work', return_value=self.folder))
        for voice in (film.short_voice, film.full_voice):
            self.enterContext(patch.object(voice, 'prepare', return_value=self.plan))
        self.run_command = self.enterContext(patch.object(film.subprocess, 'run'))
        self.log = self.enterContext(redirect_stdout(StringIO()))
        self.enterContext(redirect_stderr(StringIO()))

    def test_prepare_and_missing_audio_cannot_start_a_paid_request(self):
        for cut in ('short', 'full'):
            film.main(cut, ['en', '--prepare'])
            with self.assertRaises(SystemExit):
                film.main(cut, ['en'])
        self.assertIn('001.txt', self.log.getvalue())
        self.run_command.assert_not_called()

    def test_last_take_starts_correct_film_and_existing_wavs_are_kept(self):
        events = []
        existing = self.folder/'000.wav'
        existing.write_bytes(b'original')
        self.plan[0].insert(0, dict(file=existing.name))
        def synthesize(command, **options):
            self.assertTrue(options['check'])
            self.assertEqual(command[-1], self.wav)
            self.assertEqual(command[command.index('-Language')+1], 'en')
            self.wav.write_bytes(b'new')
            events.append('record')
        self.run_command.side_effect = synthesize
        with patch.object(film.short_voice, 'speech'), patch.object(film, 'finish') as finish:
            finish.side_effect = lambda args, cut, *_: events.append(cut)
            film.main('short', ['en', '--record'])
            film.main('full', ['en', '--record'])
        self.assertEqual(events, ['record', 'short', 'full'])
        self.assertEqual(existing.read_bytes(), b'original')

    def test_failed_synthesis_cannot_render_or_retry_an_uncertain_request(self):
        self.run_command.side_effect = subprocess.CalledProcessError(1, 'pwsh')
        with patch.object(film, 'finish') as finish:
            with self.assertRaises(subprocess.CalledProcessError):
                film.main('short', ['en', '--record'])
            with self.assertRaises(RuntimeError):
                film.main('short', ['en', '--record'])
            finish.assert_not_called()
        self.run_command.assert_called_once()

    def test_listening_and_bad_timing_never_reach_capture(self):
        self.wav.touch()
        with patch.object(film, 'soundtrack', return_value=(self.folder, {}, [])) as mix:
            film.main('full', ['en', '--audio-only'])
            mix.side_effect = ValueError('Shot overrun')
            with self.assertRaisesRegex(ValueError, 'overrun'):
                film.main('full', ['en'])
        self.run_command.assert_not_called()
        self.assertFalse(list(self.out.iterdir()))

    def test_capture_routes_both_short_parts_and_the_feature(self):
        inputs = dict(cut='short', lang='en', intro='missing')
        film.capture(self.folder, film.FilmProfile(True), inputs, True, opening=True, body=True)
        inputs.update(cut='full', lang='zh')
        film.capture(self.folder, film.FilmProfile(), inputs, False, opening=False, body=True)
        self.assertEqual([call.args[0] for call in self.run_command.call_args_list], [
            ['node', 'scripts/short-opening.cjs', 'en', '--preview'],
            ['node', 'scripts/film-frames.cjs', '--narrated', 'en', '--preview'],
            ['node', 'scripts/full-frames.cjs', 'zh']])

    def test_short_voice_publishes_local_files_only_after_both_movies_pass(self):
        self.wav.write_bytes(b'take')
        stem = 'math-2026-short-en-moss'
        events = []
        def assemble(lang, audio, dest, *plan, **options):
            events.append('assemble')
            (audio/'timing.json').write_text('{"duration": 64000}')
            (audio/'voice.wav').write_bytes(b'aligned')
            for ext in ('.srt', '.mp3', '.wav'):
                dest.with_suffix(ext).write_bytes(b'current')
        def mix(audio, *rest, **options):
            events.append('mix')
            (audio/'mix.wav').write_bytes(b'mix')
        def encode(folder, lang, clock, opening, software, *, staging, **options):
            events.append('opening' if opening else 'movie')
            result = staging/(stem + ('-opening' if opening else '')+'.mp4')
            (staging/'chapters.txt').write_text('chapters')
            result.write_bytes(b'4K')
            return result
        self.enterContext(patch.object(film, 'assemble', side_effect=assemble))
        self.enterContext(patch.object(film, 'mixdown', side_effect=mix))
        self.enterContext(patch.object(film, 'visual_inputs', return_value={'lang': 'en'}))
        self.enterContext(patch.object(film, 'capture', side_effect=lambda *a, **k: events.append('capture')))
        self.enterContext(patch.object(film, 'encode', side_effect=encode))
        verify = self.enterContext(patch.object(film, 'verify_export'))
        verify.side_effect = [None, ValueError('Bad captions')]
        with self.assertRaisesRegex(ValueError, 'Bad captions'):
            film.main('short', ['en'])
        self.assertEqual(events, ['assemble', 'mix', 'capture', 'opening', 'movie'])
        self.assertFalse(list(self.out.iterdir()))
        verify.side_effect = None
        film.main('short', ['en', '--film'])
        self.assertEqual(events.count('mix'), 1)
        self.assertEqual(sorted(p.name for p in self.out.iterdir()),
                         [stem+ext for ext in ('-opening.mp4', '.mp3', '.mp4', '.srt', '.wav')])
        self.wav.write_bytes(b'new recording')
        with patch.object(film, 'reusable_picture', return_value=None):
            film.main('short', ['en', '--film'])
        self.assertEqual(events.count('mix'), 2)

    def test_picture_reuse_requires_the_same_inputs_and_verified_file(self):
        movie, receipt = self.out/'film.mp4', self.folder/'picture.json'
        movie.write_bytes(b'original')
        inputs = dict(body='reader', lang='en')
        receipt.write_text(json.dumps(dict(inputs=inputs, movies={movie.name: film.digest(movie)})))
        profile = film.FilmProfile()
        with patch.object(profile, 'check_movie') as check:
            self.assertEqual(film.reusable_picture(profile, inputs, movie, receipt, 3000), movie)
            self.assertIsNone(film.reusable_picture(profile, dict(inputs, body='edited'), movie, receipt, 3000))
            check.assert_called_once_with(movie, 90, 30, language='eng')
            check.side_effect = ValueError('Wrong size')
            self.assertIsNone(film.reusable_picture(profile, inputs, movie, receipt, 3000))
            movie.write_bytes(b'changed')
            self.assertIsNone(film.reusable_picture(profile, inputs, movie, receipt, 3000))
            self.assertEqual(check.call_count, 2)

    def test_failed_replacement_restores_the_previous_set(self):
        staged, live = self.folder/'film.srt', self.out/'film.srt'
        staged.write_bytes(b'new')
        live.write_bytes(b'old')
        with self.assertRaises(OSError):
            film.install([(staged, live), (self.folder/'missing.mp4', self.out/'film.mp4')], self.folder)
        self.assertEqual(live.read_bytes(), b'old')
        self.assertEqual(staged.read_bytes(), b'new')


if __name__ == '__main__':
    unittest.main()
