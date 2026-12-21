# Follow-ups

Changes found while checking this site against the flexaccessdev repos that belong in
another repo, or that were left out of the site on purpose. Work an item in its repo
(or here), then delete it from this list.

## flexaccess-keys

- The Linux release binary needs glibc 2.38 or newer (`flexaccess-keys-linux-amd64.gz` of
  v0.3.1 fails on Debian 12 with "version `GLIBC_2.38' not found"), while the flextunnel and
ezvpn binaries it is installed beside run on glibc 2.28 and up, which is what this site
states for them. Build it against the same glibc as the other two, or say on `/keys` which
  systems it runs on. Found while building
  [flextunnel-modal-example](https://github.com/flexaccessdev/flextunnel-modal-example),
  whose key-generation image is pinned to Debian 13 for this reason.
