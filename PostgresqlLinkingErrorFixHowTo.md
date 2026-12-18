# Fixing `"The PostgreSQL is not supported in current drogon build, please install the development library first."`

## Why This Happens
When loading `ApplicationConfiguration.json` (which defines a `postgresql` entry under `db_clients`), Drogon attempts to initialize its PostgreSQL client.

However, the pre-built Homebrew bottle of `drogon` on macOS is compiled **without** PostgreSQL (`libpq`) support. Even if `libpq` and `postgresql` are installed on your machine, Drogon enables database drivers at **Drogon's own compile time**, not at runtime.

---

## How to Fix It

### 1. Ensure `libpq` is installed
```bash
brew install libpq
```

### 2. Unlink the Homebrew `drogon` bottle (so it doesn't shadow your source build)
```bash
brew unlink drogon
```

### 3. Build and install Drogon from source with PostgreSQL support
> Note: Homebrew's `libpq` is keg-only, so `CMAKE_PREFIX_PATH` must point to `$(brew --prefix libpq)`. `-Wno-deprecated-declarations` avoids OpenSSL 4.1 deprecation errors treated as fatal by Trantor's `-Werror`.

```bash
git clone --depth 1 --branch v1.9.14 --recurse-submodules https://github.com/drogonframework/drogon.git /tmp/drogon-src

cmake -S /tmp/drogon-src -B /tmp/drogon-src/build \
  -DCMAKE_PREFIX_PATH="$(brew --prefix libpq)" \
  -DCMAKE_INSTALL_PREFIX=/opt/homebrew \
  -DBUILD_POSTGRESQL=ON \
  -DBUILD_EXAMPLES=OFF \
  -DBUILD_SHARED_LIBS=ON \
  -DCMAKE_CXX_FLAGS="-Wno-deprecated-declarations"

cmake --build /tmp/drogon-src/build -j"$(sysctl -n hw.ncpu)"
cmake --install /tmp/drogon-src/build
```

Verify in the `cmake` configure output that you see:
```text
-- Found PostgreSQL: /opt/homebrew/opt/libpq/lib/libpq.dylib ...
```

### 4. Clean rebuild the project
Remove the cached CMake build directory so it picks up the newly installed Drogon libraries, then run the build script:
```bash
cd PaperTradingPlatformOrchestratorServiceLayerMSC
rm -rf OrchestratorBuilds
bash BuildOrhestratorProject.sh
```
