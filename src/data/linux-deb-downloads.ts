// Built and verified on each named distro by linux-packages-release.yml.
export const linuxDebReleaseTag = 'linux-packages-v0.11.9.6';
export const linuxDebVersion = '0.11.9.6';
const releases = 'https://github.com/Globulation2/glob2/releases';
export const linuxDebReleaseUrl = `${releases}/tag/${linuxDebReleaseTag}`;
const architectureLabels = { arm64: 'ARM64', amd64: 'x86-64' } as const;

interface PackagePair {
  id: string;
  name: string;
  logo: string;
  architecture: keyof typeof architectureLabels;
  clientSha256: string;
  dataSha256: string;
}

const pairs: PackagePair[] = [
  {
    id: 'debian-sid',
    name: 'Debian sid (unstable)',
    logo: 'debian.svg',
    architecture: 'amd64',
    clientSha256: 'ecd63aec5c62cd87ae7c768133e2724920bac916ca3c5539f6c9a2138135de47',
    dataSha256: '50ba02bea4e6d69a5f07dc8cd0ee0e9427a0cfa15877c905a9683a0347944c5c',
  },
  {
    id: 'debian-sid',
    name: 'Debian sid (unstable)',
    logo: 'debian.svg',
    architecture: 'arm64',
    clientSha256: '1edf4212b14fc6b1a98f0fc14f9a64ac6e4bac276819ac3c036d38ff9a204f3f',
    dataSha256: '50ba02bea4e6d69a5f07dc8cd0ee0e9427a0cfa15877c905a9683a0347944c5c',
  },
  {
    id: 'ubuntu-26.10',
    name: 'Ubuntu 26.10',
    logo: 'ubuntu.png',
    architecture: 'amd64',
    clientSha256: '857a72d3be6d23c840067ff148d66159363b78f13f845b9cf451910609bc1b2a',
    dataSha256: 'd43877290591ed74f9be9150aca0fbd9217596be5eb1718f31d6f76f2803b9e2',
  },
  {
    id: 'ubuntu-26.10',
    name: 'Ubuntu 26.10',
    logo: 'ubuntu.png',
    architecture: 'arm64',
    clientSha256: '4c0d469ee04be1cf62ac8be4a859a75f2229a9f813babf2ac6058b33c53e4116',
    dataSha256: 'd43877290591ed74f9be9150aca0fbd9217596be5eb1718f31d6f76f2803b9e2',
  },
];

export const linuxDebDownloads = pairs.map(({ id, name, logo, architecture, clientSha256, dataSha256 }) => {
  const client = `${id}-glob2_${linuxDebVersion}-1.glob2.1_${architecture}.deb`;
  const data = `${id}-glob2-data_${linuxDebVersion}-1.glob2.1_all.deb`;
  const base = `${releases}/download/${linuxDebReleaseTag}`;
  return {
    name: `${name} · ${architectureLabels[architecture]}`,
    logo,
    client: { name: client, url: `${base}/${client}`, sha256: clientSha256 },
    data: { name: data, url: `${base}/${data}`, sha256: dataSha256 },
  };
});
