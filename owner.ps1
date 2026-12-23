$ErrorActionPreference="Stop"
$account=Read-Host "Dedicated owner email (existing account will be promoted and password replaced)"
$secret=Read-Host "Owner password, at least 8 characters" -AsSecureString
try {
 $env:GK_PASSWORD=[System.Net.NetworkCredential]::new("",$secret).Password
 node "$PSScriptRoot\server.mjs" owner $account
} finally { Remove-Item Env:GK_PASSWORD -ErrorAction SilentlyContinue }
