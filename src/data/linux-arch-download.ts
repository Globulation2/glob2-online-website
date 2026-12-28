const filename = 'glob2-0.11.10.0-1-x86_64.pkg.tar.zst';
const tag = 'linux-packages-v0.11.10.0';
const repository = 'https://github.com/Globulation2/glob2';

export const archDownload = {
  filename,
  version: '0.11.10.0',
  url: `${repository}/releases/download/${tag}/${filename}`,
  releaseUrl: `${repository}/releases/tag/${tag}`,
  sha256: '6028213b500f78510bfe67d85620803bf67a8fdb10289dacce580838210cd87c',
};
