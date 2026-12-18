import { CodeBlock } from "../components/code-block";
import type { GuideText } from "./types";

const KEYS_REPO = "https://github.com/flexaccessdev/flexaccess-keys";

/**
 * Making FlexAccess keys without the binary: the two standalone scripts, and
 * recipes that build the same keys with OpenSSL, Node.js or Python. Copied
 * from flexaccess-keys' docs/scripts.md; when the key format or the scripts
 * change, update this page from there.
 */
const CODE = {
  install_list: "e",
  get: "u",
  get_ps: "n",
  usage_client: "o",
  usage_client_ps: "o",
  usage_server: "o",
  json: "o",
  ossl_token: "o",
  ossl_gen: "m",
  ossl_client_file: " ",
  ossl_server_file: " ",
  ossl_derive: "o",
  node_gen: "o",
  node_derive: "o",
  py_run: "v",
  py_venv: "v",
  py_gen: "m",
  py_derive: "m",
  cross: "o",
};

const keyScripts: GuideText = {
  intro: (
    <p>
      You can make the keys ezvpn and flextunnel authenticate with without
      installing <code>flexaccess-keys</code>. Two standalone scripts, one for
      Node.js and one for Python, take the same commands and write the same key
      files; and the recipes below build the same keys with OpenSSL, Node.js or
      Python alone, for your own tooling. A key made any of these ways reads the
      same everywhere: in the binary, the tools, the apps and the other scripts.
    </p>
  ),
  sections: [
    {
      id: "scripts",
      title: "The scripts",
      body: (
        <>
          <p>
            Each script is one file and a full alternative to the binary, with
            the same commands and flags:
          </p>
          <CodeBlock code={CODE.install_list} noCopy />
          <ul>
            <li>
              <code>flexaccess-keys.mjs</code> needs Node.js 24.6 or later, or
              26 or later, and nothing else: it uses the built-in{" "}
              <code>node:crypto</code>. Node.js 22 has no ML-DSA, so it can't
              run the script. It runs anywhere Node does, Windows included.
            </li>
            <li>
              <code>flexaccess-keys.py</code> needs Python 3.11 or later and the{" "}
              <a href="https://pypi.org/project/cryptography/">
                <code>cryptography</code>
              </a>{" "}
              package. It declares that dependency inline, so{" "}
              <a href="https://docs.astral.sh/uv/">uv</a>'s <code>uv run</code>{" "}
              installs it in a throwaway environment. Without uv, run{" "}
              <code>pip install 'cryptography&gt;=50.0.0'</code> and then{" "}
              <code>python3 flexaccess-keys.py</code>. ML-DSA needs a{" "}
              <code>cryptography</code> built with it, as the PyPI wheels are; a
              distribution package linked against an older system OpenSSL may
              not be, and the script says so.
            </li>
          </ul>
          <h3 id="get-a-script">Get a script</h3>
          <p>Each is published next to the binary's installers:</p>
          <CodeBlock code={CODE.get} />
          <p>In Windows PowerShell:</p>
          <CodeBlock code={CODE.get_ps} />
          <p>
            Or copy it from a checkout of the{" "}
            <a href={KEYS_REPO}>flexaccess-keys repository</a>. The scripts are
            short: read the one you use before making keys with it.
          </p>
        </>
      ),
    },
    {
      id: "usage",
      title: "Make and authorize keys",
      body: (
        <>
          <p>
            Write a client's private key file, readable only by you, and add its
            public key ID to a server's authorized-clients file (a space and a
            name for the client may follow it):
          </p>
          <CodeBlock code={CODE.usage_client} />
          <p>
            The same in PowerShell (Windows PowerShell 5.1 or PowerShell 7):
          </p>
          <CodeBlock code={CODE.usage_client_ps} />
          <p>
            Write a server's private key file and print the fingerprint its
            clients pin:
          </p>
          <CodeBlock code={CODE.usage_server} />
          <ul>
            <li>
              For Python, replace <code>node flexaccess-keys.mjs</code> with{" "}
              <code>uv run flexaccess-keys.py</code>; nothing else changes.
            </li>
            <li>
              Without <code>--output</code>, the key file goes to standard
              output. <code>--output</code> won't overwrite a file unless you
              pass <code>--force</code>, which replaces it atomically.
            </li>
            <li>
              <code>--json</code> prints output for scripts:
            </li>
          </ul>
          <CodeBlock code={CODE.json} />
        </>
      ),
    },
    {
      id: "by-hand",
      title: "Make keys by hand",
      body: (
        <>
          <p>
            Each recipe below makes the same private key, public key ID and
            server fingerprint as the binary, with only the underlying tools.
            Use one to build key generation into your own tooling without
            shipping a script. The recipes print both forms of the hash; keep
            the one the key's role uses, the public key ID for a client's key or
            the server fingerprint for a server's.
          </p>
          <ul>
            <li>
              The private key is the 32-byte ML-DSA-87 seed (FIPS 204) followed
              by a 4-byte checksum, as unpadded URL-safe base64, after{" "}
              <code>mldsa87-sec:</code>.
            </li>
            <li>
              The SHA-384 of the 2592-byte public key, encoded the same way,
              follows <code>SHA384:</code> in the server fingerprint. Followed
              by its own checksum, it follows <code>mldsa87-id:</code> in the
              public key ID.
            </li>
            <li>
              A checksum is the first 4 bytes of the SHA-384 of the token's
              prefix and the bytes it carries. It catches a mistyped key.
            </li>
            <li>
              Every recipe derives the public key the same way: it wraps the
              seed in the 22-byte PKCS#8 header of an ML-DSA-87 key in seed form
              (RFC 9881) and lets the tool expand it.
            </li>
          </ul>
          <p>
            The whole format is in{" "}
            <a href={`${KEYS_REPO}/blob/main/docs/key-format.md`}>
              flexaccess-keys' key format
            </a>
            .
          </p>
        </>
      ),
    },
    {
      id: "openssl",
      title: "With OpenSSL",
      body: (
        <>
          <p>
            Needs OpenSSL 3.5 or later, for ML-DSA, and Bash. Both recipes use
            this function, which writes a checksummed token: the prefix, then
            the bytes on its input and their checksum as one run of base64.
          </p>
          <CodeBlock code={CODE.ossl_token} />
          <h3 id="openssl-generate">Generate a key</h3>
          <p>
            A random 32-byte seed is the private key. The last 2592 bytes of the
            public key derived from it are the raw public key, which is hashed.{" "}
            <code>pipefail</code>, set inside the command substitution only,
            makes a failed <code>openssl</code> step fail the assignment;
            without it, <code>openssl dgst</code> would hash empty input and
            print a valid-looking hash.
          </p>
          <CodeBlock code={CODE.ossl_gen} />
          <p>
            <code>$hash</code> is the SHA-384 as standard base64: 48 bytes
            encode to 64 characters with no padding, so translating{" "}
            <code>+</code> and <code>/</code> to <code>-</code> and{" "}
            <code>_</code> gives the hash as the server fingerprint writes it.
          </p>
          <p>
            Write a client's key file. Only the private key line is required;
            the <code>#</code> lines and the hash line are optional. Unlike the
            binary, <code>&gt;</code> overwrites an existing file, so pick a
            path that is not in use:
          </p>
          <CodeBlock code={CODE.ossl_client_file} />
          <p>A server's key file holds the server fingerprint instead:</p>
          <CodeBlock code={CODE.ossl_server_file} />
          <h3 id="openssl-derive">Read the hash from a key file</h3>
          <p>
            The same as <code>show-client-key</code> (the{" "}
            <code>mldsa87-id:</code> line) and <code>show-server-key</code> (the{" "}
            <code>SHA384:</code> line). Writing the seed out as a token again
            and comparing checks the checksum, so a mistyped key is reported
            instead of being read as another key.
          </p>
          <CodeBlock code={CODE.ossl_derive} />
        </>
      ),
    },
    {
      id: "nodejs",
      title: "With Node.js",
      body: (
        <>
          <p>
            Node's built-in <code>node:crypto</code> does ML-DSA with no other
            packages. Use Node.js 24.6 or later, or 26 or later, as the script
            does. Its JWK export gives the seed (<code>priv</code>) and the
            public key (<code>pub</code>) as unpadded URL-safe base64.
          </p>
          <h3 id="nodejs-generate">Generate a key</h3>
          <CodeBlock code={CODE.node_gen} />
          <h3 id="nodejs-derive">Read the hash from a key file</h3>
          <p>
            As with OpenSSL, rebuild the PKCS#8 key around the seed and let Node
            derive the public half. Writing the seed out as a token again and
            comparing checks the checksum:
          </p>
          <CodeBlock code={CODE.node_derive} />
        </>
      ),
    },
    {
      id: "python",
      title: "With Python",
      body: (
        <>
          <p>
            Needs Python 3.11 or later and the <code>cryptography</code>{" "}
            package, built with ML-DSA as the PyPI wheels are; the standard
            library alone can't do ML-DSA. With uv, the scripts below run in a
            throwaway environment:
          </p>
          <CodeBlock code={CODE.py_run} />
          <p>Or with a virtual environment:</p>
          <CodeBlock code={CODE.py_venv} />
          <h3 id="python-generate">Generate a key</h3>
          <CodeBlock title="generate.py" code={CODE.py_gen} />
          <h3 id="python-derive">Read the hash from a key file</h3>
          <p>
            Writing the seed out as a token again and comparing checks the
            checksum:
          </p>
          <CodeBlock title="derive.py" code={CODE.py_derive} />
        </>
      ),
    },
    {
      id: "cross-check",
      title: "Cross-check a key",
      body: (
        <>
          <p>Any tool can confirm a key made by another:</p>
          <CodeBlock code={CODE.cross} />
          <p>
            Every one prints the same <code>mldsa87-id:</code> public key ID,
            and with <code>show-server-key</code> the same <code>SHA384:</code>{" "}
            server fingerprint, for the same key file.
          </p>
        </>
      ),
    },
  ],
};

export default keyScripts;
