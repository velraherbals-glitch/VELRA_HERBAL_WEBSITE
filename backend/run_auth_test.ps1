$ErrorActionPreference = 'Continue'
$baseUrl = "http://localhost:5000"
$testEmail = "velratest_$(Get-Date -Format 'HHmmss')@example.com"

Write-Host "Using test email: $testEmail"
Write-Host ""

# ── REGISTRATION ─────────────────────────────────────────────────────────────
$regBody = @{
    name     = "Velra Test User"
    email    = $testEmail
    password = "Test@12345"
    phone    = "9876543210"
    address  = "12 Test Lane, Chennai"
    state    = "Tamil Nadu"
} | ConvertTo-Json

Write-Host "=== REGISTRATION REQUEST ===" -ForegroundColor Cyan
try {
    $regResp = Invoke-WebRequest -Uri "$baseUrl/api/v1/customers/auth/register" `
        -Method POST -Body $regBody -ContentType "application/json" -UseBasicParsing
    $regStatus = $regResp.StatusCode
    $regBody2  = $regResp.Content | ConvertFrom-Json
    Write-Host "HTTP Status : $regStatus"
    Write-Host "Body        :"
    $regBody2 | ConvertTo-Json -Depth 5
} catch {
    $regStatus = $_.Exception.Response.StatusCode.value__
    $regBody2  = $_.ErrorDetails.Message
    Write-Host "HTTP Status : $regStatus"
    Write-Host "Body        : $regBody2"
}

Write-Host ""

# ── DATABASE CHECK ────────────────────────────────────────────────────────────
Write-Host "=== DATABASE CHECK ===" -ForegroundColor Cyan
node cleanup_and_query.js

Write-Host ""

# ── LOGIN ─────────────────────────────────────────────────────────────────────
$loginBody = @{
    email    = $testEmail
    password = "Test@12345"
} | ConvertTo-Json

Write-Host "=== LOGIN REQUEST ===" -ForegroundColor Cyan
try {
    $loginResp = Invoke-WebRequest -Uri "$baseUrl/api/v1/customers/auth/login" `
        -Method POST -Body $loginBody -ContentType "application/json" -UseBasicParsing
    $loginStatus = $loginResp.StatusCode
    $loginJson   = $loginResp.Content | ConvertFrom-Json
    Write-Host "HTTP Status : $loginStatus"
    Write-Host "Body        :"
    $loginJson | ConvertTo-Json -Depth 5

    $token = $loginJson.data.accessToken
    if ($token) {
        Write-Host ""
        Write-Host "JWT Token   : PRESENT" -ForegroundColor Green
        Write-Host "Token Start : $($token.Substring(0, [Math]::Min(60,$token.Length)))..."
        Write-Host ""
        Write-Host "RESULT: PASS" -ForegroundColor Green
    } else {
        Write-Host ""
        Write-Host "JWT Token   : NOT PRESENT" -ForegroundColor Red
        Write-Host "RESULT: FAIL" -ForegroundColor Red
    }
} catch {
    $loginStatus = $_.Exception.Response.StatusCode.value__
    $loginBody2  = $_.ErrorDetails.Message
    Write-Host "HTTP Status : $loginStatus"
    Write-Host "Body        : $loginBody2"
    Write-Host ""
    Write-Host "RESULT: FAIL" -ForegroundColor Red
}
