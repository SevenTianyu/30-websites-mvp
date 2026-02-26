# 29 Website MVP Starter Script
# Save as start-all.ps1

$projects = @(
    @{Name="01-AI-SEO"; Path="D:\006Code\ai-seo-writer"; Port=3456},
    @{Name="02-Keyword-Research"; Path="D:\006Code\websites\02-keyword-research"; Port=3502},
    @{Name="03-AI-Image-Gen"; Path="D:\006Code\websites\03-ai-image-gen"; Port=3503},
    @{Name="05-PDF-Tools"; Path="D:\006Code\websites\05-pdf-tools"; Port=3505},
    @{Name="06-Resume-Builder"; Path="D:\006Code\websites\06-resume-builder"; Port=3506},
    @{Name="07-Social-Scheduler"; Path="D:\006Code\websites\07-social-scheduler"; Port=3507},
    @{Name="08-QR-Generator"; Path="D:\006Code\websites\08-qr-generator"; Port=3508},
    @{Name="09-URL-Shortener"; Path="D:\006Code\websites\09-url-shortener"; Port=3509},
    @{Name="10-Color-Palette"; Path="D:\006Code\websites\10-color-palette"; Port=3510},
    @{Name="11-Speed-Test"; Path="D:\006Code\websites\11-speed-test"; Port=3511},
    @{Name="12-Form-Builder"; Path="D:\006Code\websites\12-form-builder"; Port=3512},
    @{Name="13-Mind-Map"; Path="D:\006Code\websites\13-mind-map"; Port=3513},
    @{Name="14-Diagram-Tool"; Path="D:\006Code\websites\14-diagram-tool"; Port=3514},
    @{Name="15-Whiteboard"; Path="D:\006Code\websites\15-whiteboard"; Port=3515},
    @{Name="18-Recipe-Blog"; Path="D:\006Code\websites\18-recipe-blog"; Port=3518},
    @{Name="19-Fitness-Planner"; Path="D:\006Code\websites\19-fitness-planner"; Port=3519},
    @{Name="20-Finance-Calc"; Path="D:\006Code\websites\20-finance-calc"; Port=3520},
    @{Name="22-Parenting-Guide"; Path="D:\006Code\websites\22-parenting-guide"; Port=3522},
    @{Name="23-Pet-Care"; Path="D:\006Code\websites\23-pet-care"; Port=3523},
    @{Name="25-Calculators"; Path="D:\006Code\websites\25-calculators"; Port=3525},
    @{Name="26-Unit-Converter"; Path="D:\006Code\websites\26-unit-converter"; Port=3526},
    @{Name="27-World-Clock"; Path="D:\006Code\websites\27-world-clock"; Port=3527},
    @{Name="28-Password-Gen"; Path="D:\006Code\websites\28-password-gen"; Port=3528},
    @{Name="29-Regex-Tester"; Path="D:\006Code\websites\29-regex-tester"; Port=3529},
    @{Name="30-JSON-Formatter"; Path="D:\006Code\websites\30-json-formatter"; Port=3530}
)

$started = 0
$failed = 0

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  Starting 29 Website MVP Projects" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

foreach ($project in $projects) {
    $hasPackage = Test-Path "$($project.Path)\package.json"
    $hasServer = Test-Path "$($project.Path)\server.js"
    
    if (-not $hasPackage -or -not $hasServer) {
        Write-Host "SKIP: $($project.Name) - missing files" -ForegroundColor Yellow
        $failed++
        continue
    }
    
    Write-Host "START: $($project.Name) on port $($project.Port)..." -ForegroundColor Green
    
    try {
        Start-Process powershell -ArgumentList "-Command", "cd '$($project.Path)'; node server.js" -WindowStyle Minimized -ErrorAction Stop
        $started++
        Start-Sleep -Milliseconds 800
    } catch {
        Write-Host "FAIL: $($project.Name)" -ForegroundColor Red
        $failed++
    }
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  Done!" -ForegroundColor Green
Write-Host "  Success: $started projects" -ForegroundColor Green
Write-Host "  Failed: $failed projects" -ForegroundColor $(if($failed -gt 0){"Red"}else{"Green"})
Write-Host "========================================" -ForegroundColor Cyan

Write-Host "`nAll projects are running at:" -ForegroundColor Yellow
Write-Host "  http://localhost:3456 - AI SEO Writer" -ForegroundColor White
Write-Host "  http://localhost:3502 - Keyword Research" -ForegroundColor White
Write-Host "  http://localhost:3503 - AI Image Gen" -ForegroundColor White
Write-Host "  ... (25 projects total)" -ForegroundColor Gray

Write-Host "`nPress any key to see all links..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

Write-Host "`nAll project links:" -ForegroundColor Cyan
foreach ($p in $projects) {
    Write-Host "  http://localhost:$($p.Port) - $($p.Name)" -ForegroundColor White
}

Write-Host "`n`nOpen your browser and visit the links above!" -ForegroundColor Green
