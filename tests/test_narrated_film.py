"""Exercise the voice commands without a network, browser or paid speech."""
from contextlib import redirect_stdout, redirect_stderr
from io import StringIO
import json
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch
import wave

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'scripts'))
import full_cues
import narrated_film as film
import short_cues
import short_film
import voice_plan
import voice_windows


class TitleSound(unittest.TestCase):
    def test_year_opens_with_the_iris_and_fades_into_january(self):
        for at, title in [({'first-pages': short_cues.INTRO}, 51600),
                          ({'year-2026': 192340, 'first-pages': 194740}, 192340)]:
            start, audio = short_film.year_bloom(at)
            self.assertEqual(start, title - 1810)
            self.assertEqual(audio.shape, (211200, 2))
            self.assertTrue(np.isfinite(audio).all())
            self.assertTrue(.2 < np.max(np.abs(audio)) < .4)
            self.assertLess(np.max(np.abs(audio[(at['first-pages']-start)*48:])), .01)


class VoicePlan(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)

    def test_changed_reading_gets_a_reusable_pickup_and_preserves_the_old_take(self):
        original = self.root / 'first.wav'
        original.write_bytes(b'earlier take')
        original.with_suffix('.txt').write_text('First.', encoding='utf-8-sig')
        original.with_suffix('.request').write_text('Legacy receipt')
        pickup = self.root / voice_plan.recording(self.root, 'first', 'Second.')
        self.assertNotEqual(original, pickup)
        self.assertFalse(pickup.exists())
        self.assertEqual(pickup.with_suffix('.txt').read_text(), 'Second.')
        pickup.write_bytes(b'new take')
        self.assertEqual(voice_plan.recording(self.root, 'first', 'Second.'), pickup.name)
        self.assertEqual(voice_plan.recording(self.root, 'first', 'First.'), original.name)
        self.assertEqual(original.read_bytes(), b'earlier take')
        self.assertEqual(pickup.read_bytes(), b'new take')
        self.assertEqual(original.with_suffix('.txt').read_text(encoding='utf-8-sig'), 'First.')

    def test_unidentified_audio_and_uncertain_requests_cannot_be_relabelled(self):
        (self.root/'take.wav').touch()
        with self.assertRaisesRegex(ValueError, 'Missing recording input'):
            voice_plan.recording(self.root, 'take', 'New words.')
        self.assertFalse((self.root/'take.txt').exists())
        (self.root/'take.request').touch()
        with self.assertRaisesRegex(RuntimeError, 'previous request'):
            voice_plan.recording(self.root, 'take', 'New words.')

    def test_retained_audio_cannot_overlap_a_missing_pickup(self):
        with wave.open(str(self.root/'first.wav'), 'wb') as audio:
            audio.setparams((1, 2, 8000, 0, 'NONE', ''))
            audio.writeframes(bytes(16000))
        takes = [dict(scene='a', start=500, file='first.wav', id='01'),
                 dict(scene='a', start=1649, file='missing.wav', id='02')]
        at = {'a': 0, 'letter': 5000}
        with self.assertRaisesRegex(ValueError, 'limit 1499 ms'):
            film.short_voice.check_recordings(self.root, takes, at, False)
        takes[1]['start'] = 1650
        film.short_voice.check_recordings(self.root, takes, at, False)

    def projection(self):
        # Use the real scripts and a spacious test clock. No local builds or voice assets required.
        (self.root/'.checks').mkdir()
        (self.root/'narration').mkdir()
        for name in ('en.json', 'zh-Hans.json', 'scenes.json'):
            shutil.copyfile(film.ROOT/'narration'/name, self.root/'narration'/name)
        for cut, marks, module in (('full', full_cues.MARKS, full_cues),
                                   ('short', short_cues.MANDARIN, short_cues)):
            self.enterContext(patch.object(module, 'ROOT', self.root))
            cues = [dict(id=scene, ms=n*120000) for n, scene in enumerate([*marks, 'letter'], 1)]
            projection = dict(cues=cues, duration=cues[-1]['ms']+20000)
            (self.root/f'.checks/projection-{cut}.json').write_text(json.dumps(projection))
        self.enterContext(patch.object(voice_windows, 'ROOT', self.root))
        self.enterContext(patch.object(film.full_voice, 'ROOT', self.root))
        self.enterContext(patch.object(film.short_voice, 'WORK', self.root/'.cache/moss-short-48'))

    def test_scripts_use_their_own_clocks_and_preserve_the_opening_edit(self):
        self.projection()
        for cut, voice, counts, offsets in [
                ('full', film.full_voice, (153, 135),
                 [300, 10500, 19300, 31200, 41600]),
                ('short', film.short_voice, (64, 59), [200, 7300, 15000, 24800, 33400])]:
            for lang, count in zip(('zh', 'en'), counts):
                takes, at, duration = voice.prepare(lang)
                self.assertEqual(count, len(takes))
                self.assertEqual(len({t['file'] for t in takes}), count)
                expected = offsets
                if lang == 'en':
                    expected = offsets[:3] + ([24100, 34200] if cut == 'short' else [30600, 42400])
                    if cut == 'full':
                        review = next(t for t in takes if t['scene'] == 'denominator')
                        self.assertEqual(review['start']-at['denominator'], -360)
                self.assertEqual([t['start']-at['censorship'] for t in takes if t['scene']=='censorship'], expected)
                self.assertEqual([t['start']-at['unity'] for t in takes if t['scene']=='unity'], [360, 6690, 11400])
                self.assertEqual(takes[-1]['scene'], 'unity')
                if cut == 'short':
                    self.assertEqual(at['first-pages'], 54000)
                    self.assertEqual(takes[9]['start'], 54100)
                    curve = [t['start']-at['cohomology'] for t in takes if t['scene']=='cohomology']
                    self.assertEqual(curve, [6020, 12470])
                else:
                    for scene, offset in [('exam', 18200), ('avalanche', 10800)]:
                        last = [t for t in takes if t['scene'] == scene][-1]
                        self.assertEqual(last['start'], at[scene]+offset)
                self.assertGreater(duration, at['letter'])
                for take in takes:
                    if lang == 'en' and take['scene'] in ('exam', 'avalanche', 'censorship', 'last-h', 'unity'):
                        text = take['text']
                        # A silent test buffer exercises phrase splitting, not speech synthesis.
                        length = 10000
                        clip = np.zeros(length * 48)
                        captions = list(film.short_voice.subtitles(clip, lang, dict(take, end=take['start']+length)))
                        self.assertEqual(' '.join(c[2].replace('\n', ' ') for c in captions), text)
                        self.assertTrue(all(len(line) <= 42 for c in captions for line in c[2].splitlines()))

    def test_planned_sheet_needs_no_audio_and_measured_windows_reject_stale_starts(self):
        self.projection()
        original = 'Notes\n\n| Camera cue | Old | Old |\n| --- | --- | --- |\n\nAfterword\n'
        planned = voice_windows.refresh(original, planned=True)
        self.assertEqual(voice_windows.refresh(planned, planned=True), planned)
        self.assertIn('Full · planned start', planned)
        self.assertTrue(planned.endswith('\n\nAfterword\n'))
        rows = [s for s in planned.splitlines() if s.startswith('| `censorship`')]
        self.assertEqual(len(rows), 5)
        self.assertEqual([n for n, r in enumerate(rows, 1) if '—' not in r], [1, 2, 3, 4, 5])
        for scene in ('exam', 'avalanche'):
            rows = [s for s in planned.splitlines() if s.startswith(f'| `{scene}`')]
            self.assertEqual(len(rows), 2)
            self.assertTrue(rows[-1].endswith('| — |'))
        self.assertEqual(planned.count('| `unity`'), 3)
        self.assertFalse((self.root/'.cache').exists())
        for cut in ('full', 'short'):
            for lang in ('zh', 'en'):
                takes, at, duration = voice_plan.plan(cut, lang)
                directory = film.full_voice.work(lang) if cut == 'full' else film.short_voice.WORK/lang
                directory.mkdir(parents=True)
                path = directory/'timing.json'
                clock = dict(takes=[dict(t, end=t['start']+500) for t in takes], at=at, duration=duration)
                path.write_text(json.dumps(clock))
        measured = voice_windows.refresh(planned)
        self.assertIn('Full · recorded window', measured)
        self.assertRegex(measured, r'\d\d:\d\d\.\d–\d\d:\d\d\.\d')
        clock['takes'][0]['start'] += 1
        path.write_text(json.dumps(clock))
        with self.assertRaisesRegex(ValueError, 'Refresh the en short mix'):
            voice_windows.refresh(planned)

    def test_moving_a_line_to_the_next_scene_cannot_silently_shift_recordings(self):
        self.projection()
        script = self.root/'narration/en.json'
        pages = json.loads(script.read_bytes())
        pages['escape']['voice'].insert(0, pages['censorship']['voice'].pop())
        script.write_text(json.dumps(pages), encoding='utf-8')
        with self.assertRaisesRegex(ValueError, 'scene contributions'):
            film.full_voice.prepare('en')
        self.assertFalse((self.root/'.cache').exists())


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
        self.plan = ([dict(file=self.wav.name, text='One.', scene='words', start=250)], {'letter': 2300}, 3000)
        self.enterContext(patch.object(film, 'OUT', self.out))
        self.enterContext(patch.object(film.short_voice, 'WORK', self.root))
        self.enterContext(patch.object(film.full_voice, 'work', return_value=self.folder))
        for voice in (film.short_voice, film.full_voice):
            self.enterContext(patch.object(voice, 'prepare', return_value=self.plan))
        self.preflight = self.enterContext(patch.object(film.short_voice, 'check_recordings'))
        self.run_command = self.enterContext(patch.object(film.subprocess, 'run'))
        self.log = self.enterContext(redirect_stdout(StringIO()))
        self.enterContext(redirect_stderr(StringIO()))

    def test_prepare_and_missing_audio_cannot_start_a_paid_request(self):
        for cut in ('short', 'full'):
            film.main(cut, ['en', '--prepare'])
            with self.assertRaises(SystemExit):
                film.main(cut, ['en'])
        self.assertIn('001 words 00:00:00,250', self.log.getvalue())
        self.assertIn('001.txt', self.log.getvalue())
        self.assertEqual(self.preflight.call_count, 2)
        self.run_command.assert_not_called()

    def test_bad_spacing_of_retained_audio_stops_synthesis_before_spending(self):
        self.preflight.side_effect = ValueError('Review the retained take')
        with self.assertRaisesRegex(ValueError, 'retained take'):
            film.main('full', ['en', '--record'])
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

    def test_both_cuts_request_one_web_film_picture(self):
        movie = self.folder/'screening.mp4'
        film.capture('en', 'short', True, True, movie, 55000)
        film.capture('zh', 'full', False, False, movie, 220000)
        self.assertEqual([call.args[0] for call in self.run_command.call_args_list], [
            ['node', 'scripts/web-film-picture.mjs', 'en', 'short', 'preview', 'x264', movie, '55000'],
            ['node', 'scripts/web-film-picture.mjs', 'zh', 'full', 'master', 'nvenc', movie, '220000']])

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
        def encode(folder, lang, clock, opening, *, staging, picture, **options):
            self.assertEqual(picture, staging/'web-film.mp4')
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
