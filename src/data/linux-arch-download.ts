const filename = 'glob2-0.11.9.6-1-x86_64.pkg.tar.zst';
const tag = 'linux-packages-v0.11.9.6';
const repository = 'https://github.com/Globulation2/glob2';

export const archDownload = {
  filename,
  version: '0.11.9.6',
  url: `${repository}/releases/download/${tag}/${filename}`,
  releaseUrl: `${repository}/releases/tag/${tag}`,
  sha256: 'faeb3134712a3fe21998cf5ad194048ff841a714cc8f616e574809087a75787d',
};
