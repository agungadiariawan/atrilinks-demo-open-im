import 'dotenv/config';

function bacaArgumen(argv) {
  const nilai = {};
  for (let i = 0; i < argv.length; i += 1) {
    if (!argv[i].startsWith('--')) continue;
    nilai[argv[i].slice(2)] = argv[i + 1]?.startsWith('--') ? '' : argv[i + 1] ?? '';
  }
  return nilai;
}

const arg = bacaArgumen(process.argv.slice(2));

export const cfg = {
  addon: arg.addon ?? process.env.OPENIM_ADDON ?? 'http://127.0.0.1:20101',
  akun: arg.akun ?? process.env.OPENIM_AKUN ?? 'wachat1',
  token: arg.token ?? process.env.OPENIM_TOKEN ?? '',
  port: Number(arg.port ?? process.env.OPENIM_PORT ?? 8089),
  ringkas: 'ringkas' in arg,
};
