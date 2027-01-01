"""Package the four self-contained readers and their manuscripts for local review."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED


def main():
    out = Path(__file__).resolve().parents[1] / '.renders'
    files = [out / f'math-2026-{edition}{language}.html'
             for language in ('', '-en')
             for edition in ('short', 'reader', 'short-manuscript', 'manuscript')]
    archive = out / 'math-2026-offline.zip'
    temp = archive.with_suffix('.zip.tmp')
    with ZipFile(temp, 'w', compression=ZIP_DEFLATED, compresslevel=4) as package:
        for file in files:
            package.write(file, arcname=file.name)
    with ZipFile(temp) as package:
        for file in files:
            if package.read(file.name) != file.read_bytes():
                raise ValueError(f'Archive mismatch for {file.name}')
    temp.replace(archive)
    print(f'{archive.name} verified against {len(files)} offline files')


if __name__ == '__main__':
    main()
