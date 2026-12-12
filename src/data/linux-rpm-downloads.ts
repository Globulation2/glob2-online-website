// The signed OBS build 9.2 (revision 6), independently tested on Tumbleweed.
const filename = 'globulation2-0.11.9.6-9.2.x86_64.rpm';
const tag = 'linux-opensuse-v0.11.9.6';

export const tumbleweedDownload = {
  filename,
  version: '0.11.9.6',
  url: `https://storage.googleapis.com/glob2-website-public/downloads/${tag}/${filename}`,
  releaseUrl: `https://github.com/Globulation2/glob2/releases/tag/${tag}`,
  sha256: '8059cfd87e779b7076c4ddc68ae70cbcf596ed6994f48fc59b7c70a2a05fa1a0',
};
