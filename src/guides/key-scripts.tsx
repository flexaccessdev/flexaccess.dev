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
  install_list:
    "generate-client-key [-o FILE [--force]] [--json]\ngenerate-server-key [-o FILE [--force]] [--json]\nshow-client-key --private-key-file FILE [--json]\nshow-server-key --private-key-file FILE [--json]",
  get: "curl -fsSLO https://flexaccessdev.github.io/flexaccess-keys/flexaccess-keys.mjs\ncurl -fsSLO https://flexaccessdev.github.io/flexaccess-keys/flexaccess-keys.py",
  get_ps:
    "Invoke-WebRequest https://flexaccessdev.github.io/flexaccess-keys/flexaccess-keys.mjs -OutFile flexaccess-keys.mjs",
  usage_client:
    "node flexaccess-keys.mjs generate-client-key --output client.key &&\n  id=$(node flexaccess-keys.mjs show-client-key --private-key-file client.key) &&\n  printf '\\n%s\\n' \"$id\" >> authorized_clients",
  usage_client_ps:
    'node flexaccess-keys.mjs generate-client-key --output client.key\nif ($?) {\n  $id = node flexaccess-keys.mjs show-client-key --private-key-file client.key\n  if ($?) { Add-Content -Path authorized_clients -Value "`n$id" }\n}',
  usage_server:
    "node flexaccess-keys.mjs generate-server-key --output server.key &&\n  node flexaccess-keys.mjs show-server-key --private-key-file server.key",
  json: 'node flexaccess-keys.mjs generate-client-key --json\n# {"private_key":"mldsa87-sec:...","public_key_id":"mldsa87-id:..."}\nnode flexaccess-keys.mjs generate-server-key --json\n# {"fingerprint":"SHA384:...","private_key":"mldsa87-sec:..."}',
  ossl_token:
    "token() {\n  local raw\n  raw=$(openssl base64 -A) && printf '%s' \"$1\" && {\n    printf '%s' \"$raw\" | openssl base64 -d -A\n    { printf '%s' \"$1\"; printf '%s' \"$raw\" | openssl base64 -d -A; } \\\n      | openssl dgst -sha384 -binary | head -c 4\n  } | openssl base64 -A | tr '+/' '-_' | tr -d '='\n}",
  ossl_gen:
    "umask 077  # the key file below is created private\nsec=$(openssl rand 32 | token mldsa87-sec:)\nhash=$(\n  set -o pipefail\n  {\n    printf '\\x30\\x34\\x02\\x01\\x00\\x30\\x0b\\x06\\x09\\x60\\x86\\x48\\x01\\x65\\x03\\x04\\x03\\x13\\x04\\x22\\x80\\x20'\n    printf '%s' \"${sec#mldsa87-sec:}\" | tr '_-' '/+' | openssl base64 -d -A | head -c 32\n  } | openssl pkey -inform DER -pubout -outform DER | tail -c 2592 \\\n    | openssl dgst -sha384 -binary | openssl base64 -A\n) || { hash=; echo \"Error: could not derive the public key\" >&2; false; }",
  ossl_client_file:
    '[ -n "$hash" ] && {\n  echo "# ML-DSA-87 client authentication key"\n  echo "# Created: $(date -u +%Y-%m-%dT%H:%M:%SZ)"\n  echo "$(printf \'%s\' "$hash" | openssl base64 -d -A | token mldsa87-id:)"\n  echo "$sec"\n} > client.key',
  ossl_server_file:
    '[ -n "$hash" ] && {\n  echo "# ML-DSA-87 server authentication key"\n  echo "# Created: $(date -u +%Y-%m-%dT%H:%M:%SZ)"\n  echo "SHA384:$(printf \'%s\' "$hash" | tr \'+/\' \'-_\')"\n  echo "$sec"\n} > server.key',
  ossl_derive:
    "tok=$(grep -m 1 '^[[:space:]]*mldsa87-sec:' client.key | tr -d '[:space:]')\nseed() {\n  printf '%s' \"${tok#mldsa87-sec:}\" | tr '_-' '/+' | openssl base64 -d -A | head -c 32\n}\nif [ \"$(seed | token mldsa87-sec:)\" != \"$tok\" ]; then\n  echo \"Error: the private key in client.key is mistyped\" >&2\n  false\nelif hash=$(\n  set -o pipefail\n  {\n    printf '\\x30\\x34\\x02\\x01\\x00\\x30\\x0b\\x06\\x09\\x60\\x86\\x48\\x01\\x65\\x03\\x04\\x03\\x13\\x04\\x22\\x80\\x20'\n    seed\n  } | openssl pkey -inform DER -pubout -outform DER | tail -c 2592 \\\n    | openssl dgst -sha384 -binary | openssl base64 -A\n); then\n  echo \"$(printf '%s' \"$hash\" | openssl base64 -d -A | token mldsa87-id:)\"\n  echo \"SHA384:$(printf '%s' \"$hash\" | tr '+/' '-_')\"\nelse\n  echo \"Error: could not derive the public key from client.key\" >&2\n  false\nfi",
  node_gen:
    'node -e \'\nconst { createHash, generateKeyPairSync } = require("node:crypto");\nconst sha384 = (...parts) =>\n  parts.reduce((hash, part) => hash.update(part), createHash("sha384")).digest();\nconst token = (prefix, payload) =>\n  prefix +\n  Buffer.concat([payload, sha384(prefix, payload).subarray(0, 4)]).toString("base64url");\n\nconst { privateKey } = generateKeyPairSync("ml-dsa-87");\nconst jwk = privateKey.export({ format: "jwk" });\nconst hash = sha384(Buffer.from(jwk.pub, "base64url"));\nconsole.log(token("mldsa87-id:", hash));\nconsole.log("SHA384:" + hash.toString("base64url"));\nconsole.log(token("mldsa87-sec:", Buffer.from(jwk.priv, "base64url")));\n\'',
  node_derive:
    'const { createHash, createPrivateKey, createPublicKey } = require("node:crypto");\nconst { readFileSync } = require("node:fs");\nconst sha384 = (...parts) =>\n  parts.reduce((hash, part) => hash.update(part), createHash("sha384")).digest();\nconst token = (prefix, payload) =>\n  prefix +\n  Buffer.concat([payload, sha384(prefix, payload).subarray(0, 4)]).toString("base64url");\n\nconst tok = readFileSync("client.key", "utf8")\n  .split("\\n")\n  .map((line) => line.trim())\n  .find((line) => line.startsWith("mldsa87-sec:"));\nconst seed = Buffer.from(tok.slice("mldsa87-sec:".length), "base64url").subarray(0, 32);\nif (token("mldsa87-sec:", seed) !== tok) {\n  throw new Error("the private key in client.key is mistyped");\n}\n\nconst der = Buffer.concat([\n  Buffer.from("3034020100300b060960864801650304031304228020", "hex"),\n  seed,\n]);\nconst privateKey = createPrivateKey({ key: der, format: "der", type: "pkcs8" });\nconst publicJwk = createPublicKey(privateKey).export({ format: "jwk" });\nconst hash = sha384(Buffer.from(publicJwk.pub, "base64url"));\nconsole.log(token("mldsa87-id:", hash));\nconsole.log("SHA384:" + hash.toString("base64url"));',
  py_run: "uv run --with 'cryptography>=50.0.0' generate.py",
  py_venv: "uv venv\nuv pip install 'cryptography>=50.0.0'\nuv run generate.py",
  py_gen:
    'import base64\nimport hashlib\nimport secrets\nfrom cryptography.hazmat.primitives.asymmetric.mldsa import MLDSA87PrivateKey\n\ndef b64url(raw):\n    return base64.urlsafe_b64encode(raw).decode().rstrip("=")\n\ndef token(prefix, payload):\n    checksum = hashlib.sha384(prefix.encode() + payload).digest()[:4]\n    return prefix + b64url(payload + checksum)\n\nseed = secrets.token_bytes(32)\npublic = MLDSA87PrivateKey.from_seed_bytes(seed).public_key().public_bytes_raw()\n\ndigest = hashlib.sha384(public).digest()\nprint(token("mldsa87-id:", digest))\nprint("SHA384:" + b64url(digest))\nprint(token("mldsa87-sec:", seed))',
  py_derive:
    'import base64\nimport hashlib\nfrom cryptography.hazmat.primitives.asymmetric.mldsa import MLDSA87PrivateKey\n\ndef b64url(raw):\n    return base64.urlsafe_b64encode(raw).decode().rstrip("=")\n\ndef token(prefix, payload):\n    checksum = hashlib.sha384(prefix.encode() + payload).digest()[:4]\n    return prefix + b64url(payload + checksum)\n\nwith open("client.key") as file:\n    tok = next(line for line in map(str.strip, file) if line.startswith("mldsa87-sec:"))\n\ntry:\n    seed = base64.urlsafe_b64decode(tok.removeprefix("mldsa87-sec:"))[:32]\nexcept ValueError:  # not a whole number of base64 groups\n    seed = b""\nif token("mldsa87-sec:", seed) != tok:\n    raise SystemExit("Error: the private key in client.key is mistyped")\n\npublic = MLDSA87PrivateKey.from_seed_bytes(seed).public_key().public_bytes_raw()\ndigest = hashlib.sha384(public).digest()\nprint(token("mldsa87-id:", digest))\nprint("SHA384:" + b64url(digest))',
  cross:
    "node flexaccess-keys.mjs show-client-key --private-key-file client.key\nflexaccess-keys show-client-key --private-key-file client.key",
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
