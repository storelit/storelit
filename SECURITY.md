# Security

Please report a security problem in private, not in an issue: open the
[Security tab](https://github.com/storelit/storelit/security/advisories/new) and choose **Report a vulnerability**. Only the maintainers see it.

Say which version it is (`storelit --version`), what somebody could do with it, and how to see it happen.

Fixes go into the newest release only. This is a small project in maintenance mode, so there is no promised time for an answer.

## What to look at

- The app's server listens on 127.0.0.1 only and serves nobody but its own pages. Anything that lets another website, computer or
  user on the same computer read or change projects is a security problem.
- So is a project folder, template or capture that writes files outside its own folder or runs code when it is opened.
- Storelit makes no requests to other machines. If you see one, please report it.

The installer that `npx skills` runs is another project's. Report problems in it there.
