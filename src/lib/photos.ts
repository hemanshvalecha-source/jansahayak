// All photos: Unsplash License (free to use, no attribution required — credited anyway on /credits).
// Every photo is ILLUSTRATIVE stock photography, never citizen evidence.
const U = (id: string, w: number) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=72`;
export const PHOTOS = {
  aerial: '1793466196824-aaf247aaf11d', aerial2: '1632064235826-b70847052fa3', haze: '1772223884645-67c907e11d12', metro: '1793046478348-6182779feb34',
  community: '1549780100-a15a819b8ac5', street: '1769598250606-736a506b0fd3', market: '1760782065835-a6a5e06509c3', cityGreen: '1753199694052-2d6f8a6aa274',
  classroom: '1709290749293-c6152a187b14', kids: '1692269725836-fbd72e98883f', desks: '1719159381916-062fa9f435a6',
  doctor: '1706799191377-96a80beaee24', health: '1700832082200-af7deeb63d9b',
  volunteers: '1707721690544-781fe6ede937', villagers: '1609252509229-364936a1d1a2', sweeper: '1780314501317-80b578aee4e8',
  phone: '1592890288564-76628a30a657', phone2: '1526045612212-70caf35c14df',
  pothole: '1657811146442-0d66d65dbe92', garbage: '1785702217197-2a05999a37f8', garbage2: '1648867390678-8b96b1e3f249', leak: '1727703435736-d3b5f2cc113c',
  drain: '1784853646743-1a499cfbe93f', streetlight: '1641927854144-3c2c11371272', clean: '1583438861468-3b7963d64749', cleanAlley: '1763060893376-c95428e0a569', nightroad: '1566276423184-a8c13d2a88a1',
} as const;
export type PhotoKey = keyof typeof PHOTOS;
export const photo = (k: PhotoKey, w = 1400) => U(PHOTOS[k], w);
export const srcSet = (k: PhotoKey) => [480, 900, 1400, 2000].map((w) => `${U(PHOTOS[k], w)} ${w}w`).join(', ');
