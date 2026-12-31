/** Every commit is by one author and names no other: npm run authors */
import { execFileSync } from 'node:child_process';

const AUTHOR = 'Sam Whittington <69531345+SamWhittington@users.noreply.github.com>';
const log = execFileSync('git', ['log', '--format=%h%x00%an <%ae>%x00%B%x01'], {
  encoding: 'utf8',
});
const wrong = log
  .split('\x01')
  .map((entry) => entry.trim().split('\0'))
  .filter(
    ([hash, author, text]) =>
      hash && (author !== AUTHOR || /co-authored-by|generated with/i.test(text)),
  );
for (const [hash, author, text] of wrong) console.error(hash, author, text.split('\n')[0]);
process.exit(wrong.length ? 1 : 0);
