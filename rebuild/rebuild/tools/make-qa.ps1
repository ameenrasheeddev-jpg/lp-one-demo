# Regenerates the animation-free QA copy of index.html (used for screenshots)
$dir = "C:\Users\USER\OneDrive\Desktop\lp one\rebuild"
$html = Get-Content -Raw -Encoding UTF8 "$dir\index.html"

$style = @"
<style id="qa-override">
*,*::before,*::after{animation-delay:0s!important;animation-duration:.01s!important;transition-duration:.01s!important}
[data-reveal]{opacity:1!important;transform:none!important}
.hero__title .word>span{transform:none!important}
.hero__kicker,.hero__lead,.hero__actions,.hero__rotator{opacity:1!important;animation:none!important}
.hero__slide{opacity:0!important}.hero__slide.is-active{opacity:1!important;animation:none!important}
.hero__video,.hero__toggle,.card__video,.card__media::after{display:none!important}
</style>
"@

$html = $html -replace '(?s)</head>', ($style + "`n</head>")
Set-Content -Path "$dir\index.qa.html" -Value $html -Encoding UTF8
Write-Output "QA copy written."
