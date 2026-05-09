$ErrorActionPreference = 'Stop'

function Set-SlideBackground {
  param($Slide)
  $Slide.FollowMasterBackground = $false
  $Slide.Background.Fill.Solid()
  $Slide.Background.Fill.ForeColor.RGB = 0xF2F8F0
}

function Add-TitleText {
  param(
    $Slide,
    [string]$Title,
    [string]$Subtitle = ""
  )

  $titleBox = $Slide.Shapes.AddTextbox(1, 42, 16, 1180, 40)
  $titleRange = $titleBox.TextFrame.TextRange
  $titleRange.Text = $Title
  $titleRange.Font.Name = 'Aptos Display'
  $titleRange.Font.Size = 24
  $titleRange.Font.Bold = -1
  $titleRange.Font.Color.RGB = 0x1A4A1A

  if ($Subtitle) {
    $subBox = $Slide.Shapes.AddTextbox(1, 42, 50, 1180, 22)
    $subRange = $subBox.TextFrame.TextRange
    $subRange.Text = $Subtitle
    $subRange.Font.Name = 'Aptos'
    $subRange.Font.Size = 11
    $subRange.Font.Color.RGB = 0x5A725A
  }
}

function Add-Bullets {
  param(
    $Slide,
    [string[]]$Lines,
    [double]$Left = 70,
    [double]$Top = 140,
    [double]$Width = 560,
    [double]$Height = 380
  )

  $box = $Slide.Shapes.AddTextbox(1, $Left, $Top, $Width, $Height)
  $range = $box.TextFrame.TextRange
  $range.Text = ($Lines -join "`r")
  $range.Font.Name = 'Aptos'
  $range.Font.Size = 20
  $range.Font.Color.RGB = 0x355935
  $range.ParagraphFormat.Bullet.Visible = -1
  $range.ParagraphFormat.SpaceAfter = 10
}

function Add-FitImage {
  param(
    $Slide,
    [string]$ImagePath,
    [double]$BoundLeft,
    [double]$BoundTop,
    [double]$BoundWidth,
    [double]$BoundHeight
  )

  Add-Type -AssemblyName System.Drawing
  $img = [System.Drawing.Image]::FromFile($ImagePath)
  try {
    $origW = [double]$img.Width
    $origH = [double]$img.Height
  } finally {
    $img.Dispose()
  }

  $scale = [Math]::Min($BoundWidth / $origW, $BoundHeight / $origH)
  $targetW = [Math]::Round($origW * $scale, 2)
  $targetH = [Math]::Round($origH * $scale, 2)
  $left = $BoundLeft + (($BoundWidth - $targetW) / 2)
  $top = $BoundTop + (($BoundHeight - $targetH) / 2)

  $pic = $Slide.Shapes.AddPicture($ImagePath, $false, $true, $left, $top, $targetW, $targetH)
  $pic.Line.Visible = $false
}

function Add-DiagramSlide {
  param(
    $Slide,
    [string]$Title,
    [string]$Subtitle,
    [string]$ImagePath,
    [string]$Caption
  )

  Set-SlideBackground -Slide $Slide
  Add-TitleText -Slide $Slide -Title $Title -Subtitle $Subtitle

  $panel = $Slide.Shapes.AddShape(1, 36, 86, 1220, 580)
  $panel.Fill.Solid()
  $panel.Fill.ForeColor.RGB = 0xFFFFFF
  $panel.Line.ForeColor.RGB = 0xC7DAC7
  $panel.Line.Weight = 1.5

  Add-FitImage -Slide $Slide -ImagePath $ImagePath -BoundLeft 56 -BoundTop 96 -BoundWidth 1180 -BoundHeight 560

  $capBox = $Slide.Shapes.AddTextbox(1, 56, 680, 1180, 28)
  $capRange = $capBox.TextFrame.TextRange
  $capRange.Text = $Caption
  $capRange.Font.Name = 'Aptos'
  $capRange.Font.Size = 14
  $capRange.Font.Color.RGB = 0x496349
}

function Add-OverviewSlide {
  param($Slide)

  Set-SlideBackground -Slide $Slide
  Add-TitleText -Slide $Slide -Title 'Project Overview' -Subtitle 'Core idea, modules, and technology stack'

  $leftBox = $Slide.Shapes.AddShape(1, 50, 110, 560, 520)
  $leftBox.Fill.Solid()
  $leftBox.Fill.ForeColor.RGB = 0xFFFFFF
  $leftBox.Line.ForeColor.RGB = 0xC7DAC7
  $leftBox.TextFrame.TextRange.Text = "BHOOMI is an AI farming companion for plant disease diagnosis, crop recommendation, fertilizer guidance, and conversational support." + "`r`r" + "Key modules:" + "`r" + "Disease detection with image upload and camera capture" + "`r" + "Crop advisory using soil, climate, and location" + "`r" + "Fertilizer recommendation by crop and growth stage" + "`r" + "Chat assistant with optional image context" + "`r" + "User settings, history, and Google sign-in"
  $leftRange = $leftBox.TextFrame.TextRange
  $leftRange.Font.Name = 'Aptos'
  $leftRange.Font.Size = 20
  $leftRange.Font.Color.RGB = 0x355935

  $rightBox = $Slide.Shapes.AddShape(1, 650, 110, 560, 520)
  $rightBox.Fill.Solid()
  $rightBox.Fill.ForeColor.RGB = 0xFFFFFF
  $rightBox.Line.ForeColor.RGB = 0xC7DAC7
  $rightBox.TextFrame.TextRange.Text = "Implementation stack:" + "`r" + "Frontend: React 19, Tailwind CSS 4, Motion" + "`r" + "Backend wrapper: Express + Vite" + "`r" + "Cloud services: Firebase Auth and Firestore" + "`r" + "AI engine: Gemini API" + "`r" + "Packaging: PWA manifest and service worker" + "`r`r" + "Verified status:" + "`r" + "The project builds successfully with Vite production build."
  $rightRange = $rightBox.TextFrame.TextRange
  $rightRange.Font.Name = 'Aptos'
  $rightRange.Font.Size = 20
  $rightRange.Font.Color.RGB = 0x355935
}

function Add-ResultsSlide {
  param($Slide)

  Set-SlideBackground -Slide $Slide
  Add-TitleText -Slide $Slide -Title 'Results And Discussion' -Subtitle 'Observed strengths and practical notes from the implementation review'
  Add-Bullets -Slide $Slide -Lines @(
    'The application has a clear modular structure with separate feature components and shared service helpers.'
    'Firebase is used effectively for authentication, user preferences, and persistent diagnosis history.'
    'Gemini integration supports structured JSON outputs for disease, crop, fertilizer, and chat workflows.'
    'The project includes PWA support, responsive layouts, mobile camera capture, and sharing support.'
    'Production build completed successfully during verification.'
    'A main improvement area is bundle size, since the generated JavaScript bundle is relatively large.'
  ) -Left 76 -Top 140 -Width 1120 -Height 440
}

$root = Split-Path -Parent $PSScriptRoot
$pngDir = Join-Path $root 'docs\diagrams\png'
$outDir = Join-Path $root 'docs\presentation'
$outFile = Join-Path $outDir 'BHOOMI-System-Design-Fixed.pptx'

New-Item -ItemType Directory -Force -Path $outDir | Out-Null

$ppt = New-Object -ComObject PowerPoint.Application
$presentation = $ppt.Presentations.Add()
$presentation.PageSetup.SlideSize = 15

$slides = $presentation.Slides

$slide = $slides.Add($slides.Count + 1, 12)
Set-SlideBackground -Slide $slide
$title = $slide.Shapes.AddTextbox(1, 70, 130, 1100, 90)
$title.TextFrame.TextRange.Text = 'BHOOMI AI Farming Companion'
$title.TextFrame.TextRange.Font.Name = 'Aptos Display'
$title.TextFrame.TextRange.Font.Size = 30
$title.TextFrame.TextRange.Font.Bold = -1
$title.TextFrame.TextRange.Font.Color.RGB = 0x1A4A1A
$sub = $slide.Shapes.AddTextbox(1, 70, 235, 1000, 130)
$sub.TextFrame.TextRange.Text = "System Design, Architecture, Data Flow, and Implementation Presentation`rCorrected slide layout with properly fitted diagram images"
$sub.TextFrame.TextRange.Font.Name = 'Aptos'
$sub.TextFrame.TextRange.Font.Size = 20
$sub.TextFrame.TextRange.Font.Color.RGB = 0x4E694E

$slide = $slides.Add($slides.Count + 1, 12)
Add-OverviewSlide -Slide $slide

$slide = $slides.Add($slides.Count + 1, 12)
Add-DiagramSlide -Slide $slide -Title 'System Architecture' -Subtitle 'High-level interaction between UI, AI services, Firebase, and runtime delivery' -ImagePath (Join-Path $pngDir 'system-architecture.png') -Caption 'Figure: Layered architecture of the BHOOMI platform.'

$slide = $slides.Add($slides.Count + 1, 12)
Add-DiagramSlide -Slide $slide -Title 'Data Flow Diagram' -Subtitle 'How user inputs move through feature components, AI processing, storage, and output rendering' -ImagePath (Join-Path $pngDir 'data-flow-diagram.png') -Caption 'Figure: High-level data movement inside the application.'

$slide = $slides.Add($slides.Count + 1, 12)
Add-DiagramSlide -Slide $slide -Title 'Use Case Diagram' -Subtitle 'Primary user goals and connected platform services' -ImagePath (Join-Path $pngDir 'use-case-diagram.png') -Caption 'Figure: Main interactions performed by the farmer within BHOOMI.'

$slide = $slides.Add($slides.Count + 1, 12)
Add-DiagramSlide -Slide $slide -Title 'Component Diagram' -Subtitle 'Major React modules and the service dependencies they rely on' -ImagePath (Join-Path $pngDir 'component-diagram.png') -Caption 'Figure: Component-level structure of the application.'

$slide = $slides.Add($slides.Count + 1, 12)
Add-DiagramSlide -Slide $slide -Title 'Deployment Diagram' -Subtitle 'Runtime nodes across user devices, app host, and cloud services' -ImagePath (Join-Path $pngDir 'deployment-diagram.png') -Caption 'Figure: Deployment view of browser clients, server layer, and external services.'

$slide = $slides.Add($slides.Count + 1, 12)
Add-DiagramSlide -Slide $slide -Title 'Database Diagram' -Subtitle 'Main Firestore collections inferred from the application source' -ImagePath (Join-Path $pngDir 'database-diagram.png') -Caption 'Figure: User, diagnosis, and feedback data organization.'

$slide = $slides.Add($slides.Count + 1, 12)
Add-ResultsSlide -Slide $slide

$presentation.SaveAs($outFile)
$presentation.Close()
$ppt.Quit()

Write-Output $outFile
