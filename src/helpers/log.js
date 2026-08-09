import { cfg } from './config.js';

const jam = () => new Date().toTimeString().slice(0, 8);

export const catat = (tag, pesan) => console.log(`[${jam()}] ${tag.padEnd(5)} ${pesan}`);
export const rinci = (tag, pesan) => { if (!cfg.ringkas) catat(tag, pesan); };
export const lamanya = (mulai) => `${Date.now() - mulai}ms`;


export function samarkan(obj) {
  const aman = { ...obj };
  for (const kunci of ['pin', 'token', 'password']) {
    if (kunci in aman) aman[kunci] = '***';
  }
  return JSON.stringify(aman);
}

export function aksesLog(req, res, next) {
  const mulai = Date.now();
  catat('IN', `${req.method} ${req.originalUrl}`);
  if (req.body) rinci('IN', `  ${req.body}`);
  res.on('finish', () => catat('IN', `← ${res.statusCode} ${req.method} ${req.path} (${lamanya(mulai)})`));
  next();
}
