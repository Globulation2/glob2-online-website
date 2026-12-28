// Built and verified on each named distro by linux-packages-release.yml.
export const linuxDebReleaseTag = 'linux-packages-v0.11.10.0';
export const linuxDebVersion = '0.11.10.0';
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
    clientSha256: '4fbb9e9de8524d24841acf6b6ac38ad53ae4cae358f801b752eb1aec072d105f',
    dataSha256: '918f0ff02081e5c50ae7a818ba0cfcee0cb16e7b573bfd7888fea4ec358fdeea',
  },
  {
    id: 'debian-sid',
    name: 'Debian sid (unstable)',
    logo: 'debian.svg',
    architecture: 'arm64',
    clientSha256: '9ac97e7481b7e1d28ebe723da5ae1d813bb5af5158d5ccc9e034665ade1c217b',
    dataSha256: '918f0ff02081e5c50ae7a818ba0cfcee0cb16e7b573bfd7888fea4ec358fdeea',
  },
  {
    id: 'ubuntu-26.10',
    name: 'Ubuntu 26.10',
    logo: 'ubuntu.png',
    architecture: 'amd64',
    clientSha256: '79c90218d7988b3f3157866844c66cf9cb6f0151d562da1534f629a5021120fe',
    dataSha256: '357af6c439a860d04df2fbc06a530fdf810cd0c386a4d13c1faf5c6be352395b',
  },
  {
    id: 'ubuntu-26.10',
    name: 'Ubuntu 26.10',
    logo: 'ubuntu.png',
    architecture: 'arm64',
    clientSha256: 'e1844973a04f86eedf1626f9527c66839b7da8ef064dc7153e8f1c996430133d',
    dataSha256: '357af6c439a860d04df2fbc06a530fdf810cd0c386a4d13c1faf5c6be352395b',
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
