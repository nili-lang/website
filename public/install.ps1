# installs the newest nili for windows:
#
#   irm https://www.nili-lang.org/install.ps1 | iex
#
# $env:NILI_INSTALL is the folder it goes to, %LOCALAPPDATA%\Programs\nili when not set. $env:NILI_VERSION picks a
# release, like v0.7.0. running it again updates nili. to remove it, delete that folder and take it off your PATH.

# a function that throws and never exits, since iex runs this in the window it was typed in
function Install-Nili {
    $ErrorActionPreference = 'Stop'
    # the progress bar makes downloads many times slower in windows powershell
    $ProgressPreference = 'SilentlyContinue'
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
    $repo = 'https://github.com/nili-lang/nili'

    # windows on arm runs x86_64 programs too
    if (-not [Environment]::Is64BitOperatingSystem) { throw 'Nili needs a 64 bit Windows.' }

    $version = $env:NILI_VERSION
    if (-not $version) {
        # the redirect of releases/latest ends in the version, and unlike the api it has no limit
        $request = [Net.WebRequest]::Create("$repo/releases/latest")
        $request.AllowAutoRedirect = $false
        $response = $request.GetResponse()
        $version = ([string]$response.Headers['Location']).Split('/')[-1]
        $response.Close()
    }
    $version = 'v' + $version.TrimStart('v')
    if ($version -notmatch '^v\d') { throw "Can't find the newest release at $repo/releases" }

    $dir = $env:NILI_INSTALL
    if (-not $dir) { $dir = Join-Path $env:LOCALAPPDATA 'Programs\nili' }
    $dir = (New-Item -ItemType Directory -Force -Path $dir).FullName
    $tmp = Join-Path $dir ('.new-' + [Guid]::NewGuid().ToString('N'))
    New-Item -ItemType Directory -Path $tmp | Out-Null
    try {
        Write-Host "Downloading Nili $version for windows-x86_64"
        $name = "nili-$version-windows-x86_64"
        Invoke-WebRequest -UseBasicParsing "$repo/releases/download/$version/$name.zip" -OutFile "$tmp\nili.zip"
        Expand-Archive "$tmp\nili.zip" $tmp
        # the nili that is there stays until the new one runs
        & "$tmp\$name\nili.exe" --version | Out-Null
        if ($LASTEXITCODE -ne 0) { throw "nili.exe doesn't run on this system" }
        # a running exe can't be replaced, but it can be renamed
        $exe = Join-Path $dir 'nili.exe'
        Remove-Item "$dir\nili-old-*.exe" -ErrorAction SilentlyContinue
        if (Test-Path $exe) { Rename-Item $exe ('nili-old-' + [Guid]::NewGuid().ToString('N') + '.exe') }
        Move-Item "$tmp\$name\nili.exe" $exe
        Remove-Item "$dir\nili-old-*.exe" -ErrorAction SilentlyContinue
    } finally {
        Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue
    }
    Write-Host "Installed $exe"

    # read and written as it is, so entries like %USERPROFILE%\bin stay that way
    $key = [Microsoft.Win32.Registry]::CurrentUser.OpenSubKey('Environment', $true)
    $path = [string]$key.GetValue('Path', '', 'DoNotExpandEnvironmentNames')
    if (($path -split ';') -notcontains $dir) {
        $key.SetValue('Path', ((@($path.TrimEnd(';'), $dir) | Where-Object { $_ }) -join ';'), 'ExpandString')
        # changing a variable this way tells the open programs to read them again
        [Environment]::SetEnvironmentVariable('NILI_PATH_CHANGED', '1', 'User')
        [Environment]::SetEnvironmentVariable('NILI_PATH_CHANGED', $null, 'User')
        Write-Host "Added $dir to your PATH"
    }
    $key.Close()
    if (($env:Path -split ';') -notcontains $dir) { $env:Path = "$env:Path;$dir" }

    Write-Host ''
    Write-Host 'Try it:'
    Write-Host '  nili new hello; cd hello; nili run'
}

Install-Nili
