// The signed OBS build 10.1 (revision 7), independently tested on Tumbleweed.
const filename = 'globulation2-0.11.10.0-10.1.x86_64.rpm';
const tag = 'linux-opensuse-v0.11.10.0';

export const tumbleweedDownload = {
  filename,
  version: '0.11.10.0',
  url: `https://storage.googleapis.com/glob2-website-public/downloads/${tag}/${filename}`,
  releaseUrl: `https://github.com/Globulation2/glob2/releases/tag/${tag}`,
  sha256: '38694585f5e47e5904a2bd2afef3e437603b979876646daee913724fc1780b6a',
};
