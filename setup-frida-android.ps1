# Frida Android setup helper
# Usage:  powershell -ExecutionPolicy Bypass -File setup-frida-android.ps1
# Requires: USB debugging enabled on the phone, frida-tools installed (pip install frida-tools)

$ErrorActionPreference = "Stop"
$FridaVersion = "17.30.0"

function Info($m){ Write-Host "[*] $m" -ForegroundColor Cyan }
function Ok($m){ Write-Host "[+] $m" -ForegroundColor Green }
function Err($m){ Write-Host "[!] $m" -ForegroundColor Red }

# 1. Check device
$devices = adb devices | Select-String -Pattern "device$"
if (-not $devices) {
    Err "No Android device found. Enable USB debugging, connect the phone, and accept the RSA prompt."
    exit 1
}
Ok "Device connected."

# 2. Detect ABI
$abi = (adb shell getprop ro.product.cpu.abi).Trim()
Info "Device ABI: $abi"
switch -Regex ($abi) {
    "arm64" { $arch = "arm64" }
    "armeabi" { $arch = "arm" }
    "x86_64" { $arch = "x86_64" }
    "x86" { $arch = "x86" }
    default { Err "Unknown ABI '$abi'."; exit 1 }
}

# 3. Download matching frida-server
$asset = "frida-server-$FridaVersion-android-$arch.xz"
$url = "https://github.com/frida/frida/releases/download/$FridaVersion/$asset"
$out = Join-Path $env:TEMP $asset
$xz = Join-Path $env:TEMP "frida-server-$FridaVersion-android-$arch"
Info "Downloading $asset ..."
Invoke-WebRequest -Uri $url -OutFile $out
# Decompress .xz using python (no extra tools needed)
$py = "$env:LOCALAPPDATA\Programs\Python\Python312\python.exe"
& $py -c "import lzma,sys; open(sys.argv[2],'wb').write(lzma.open(sys.argv[1]).read())" $out $xz
Ok "Downloaded and extracted frida-server."

# 4. Push to device
adb push $xz /data/local/tmp/frida-server | Out-Null
adb shell "chmod 755 /data/local/tmp/frida-server"
Ok "Pushed to /data/local/tmp/frida-server"

# 5. Run (needs root). For non-rooted devices use a patched APK (frida-gadget) instead.
Info "Starting frida-server (requires root)..."
adb shell "su -c '/data/local/tmp/frida-server &'"

Start-Sleep -Seconds 2
Info "Listing processes via frida-ps -U:"
frida-ps -U
Ok "Done. If processes are listed above, Frida is working."