// Every photo on the site, with its author and licence. Shown on /credits/.
const pexels = (id) => ({ licence: 'Pexels License', licenceUrl: 'https://www.pexels.com/license/', page: `https://www.pexels.com/photo/${id}/` });

export const credits = [
  { file: 'living-room', title: 'Family relaxing in living room', by: 'Annushka Ahuja', ...pexels(8054853) },
  { file: 'kitchen', title: 'Wide angle shot of an apartment kitchen', by: 'Arina Krasnikova', ...pexels(5712145) },
  { file: 'gloves', title: 'Close-up of cleaning supplies with gloves', by: 'Jonathan Borba', ...pexels(28576636) },
  { file: 'spray', title: 'Cleaning with yellow rubber gloves and spray bottle', by: 'Jonathan Borba', ...pexels(28576625) },
  { file: 'bedroom', title: 'Housekeeping putting pillow cases on the pillows', by: 'Liliana Drew', ...pexels(9462336) },
];
