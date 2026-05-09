$ErrorActionPreference = 'Stop'

function Add-TitleText {
  param(
    $Slide,
    [string]$Title,
    [string]$Subtitle = ""
  )

  $titleBox = $Slide.Shapes.AddTextbox(1, 40, 20, 1180, 45)
  $titleRange = $titleBox.TextFrame.TextRange
  $titleRange.Text = $Title
  $titleRange.Font.Name = 'Aptos Display'
  $titleRange.Font.Size = 26
  $titleRange.Font.Bold = -1
  $titleRange.Font.Color.RGB = 0x1A4A1A

  if ($Subtitle) {
    $subBox = $Slide.Shapes.AddTextbox(1, 40, 62, 1180, 26)
    $subRange = $subBox.TextFrame.TextRange
    $subRange.Text = $Subtitle
    $subRange.Font.Name = 'Aptos'
    $subRange.Font.Size = 12
    $subRange.Font.Color.RGB = 0x5A725A
  }
}

function Add-Bullets {
  param(
    $Slide,
    [string[]]$Lines,
    [double]$Left = 70,
    [double]$Top = 150,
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

function Add-ImageFull {
  param(
    $Slide,
    [string]$ImagePath,
    [double]$Left = 65,
    [double]$Top = 105,
    [double]$Width = 1140,
    [double]$Height = 560
  )

  $Slide.Shapes.AddPicture($ImagePath, $false, $true, $Left, $Top, $Width, $Height) | Out-Null
}

function Add-ImageWithCaption {
  param(
    $Slide,
    [string]$ImagePath,
    [string]$Caption
  )

  Add-ImageFull -Slide $Slide -ImagePath $ImagePath
  $capBox = $Slide.Shapes.AddTextbox(1, 70, 690, 1120, 35)
  $capRange = $capBox.TextFrame.TextRange
  $capRange.Text = $Caption
  $capRange.Font.Name = 'Aptos'
  $capRange.Font.Size = 16
  $capRange.Font.Color.RGB = 0x496349
}

function Add-OverviewSlide {
  param($Slide)

  Add-TitleText -Slide $Slide -Title 'Project Overview' -Subtitle 'Core idea, modules, and technology stack'

  $leftBox = $Slide.Shapes.AddShape(1, 50, 120, 560, 500)
  $leftBox.Fill.ForeColor.RGB = 0xF7FBF7
  $leftBox.Line.ForeColor.RGB = 0xA5C3A5
  $leftBox.TextFrame.TextRange.Text = "BHOOMI is an AI farming companion for plant disease diagnosis, crop recommendation, fertilizer guidance, and conversational support." + "`r`r" + "Key modules:" + "`r" + "Disease detection with image upload and camera capture" + "`r" + "Crop advisory using soil, climate, and location" + "`r" + "Fertilizer recommendation by crop and growth stage" + "`r" + "Chat assistant with optional image context" + "`r" + "User settings, history, and Google sign-in"
  $leftRange = $leftBox.TextFrame.TextRange
  $leftRange.Font.Name = 'Aptos'
  $leftRange.Font.Size = 20
  $leftRange.Font.Color.RGB = 0x355935

  $rightBox = $Slide.Shapes.AddShape(1, 650, 120, 560, 500)
  $rightBox.Fill.ForeColor.RGB = 0xEEF7EE
  $rightBox.Line.ForeColor.RGB = 0xA5C3A5
  $rightBox.TextFrame.TextRange.Text = "Implementation stack:" + "`r" + "Frontend: React 19, Tailwind CSS 4, Motion" + "`r" + "Backend wrapper: Express + Vite" + "`r" + "Cloud services: Firebase Auth and Firestore" + "`r" + "AI engine: Gemini API" + "`r" + "Packaging: PWA manifest and service worker" + "`r`r" + "Verified status:" + "`r" + "The project builds successfully with Vite production build."
  $rightRange = $rightBox.TextFrame.TextRange
  $rightRange.Font.Name = 'Aptos'
  $rightRange.Font.Size = 20
  $rightRange.Font.Color.RGB = 0x355935
}

function Add-ResultsSlide {
  param($Slide)

  Add-TitleText -Slide $Slide -Title 'Results And Discussion' -Subtitle 'Observed strengths and practical notes from the implementation review'
  Add-Bullets -Slide $Slide -Lines @(
    'The application has a clear modular structure with separate feature components and shared service helpers.'
    'Firebase is used effectively for authentication, user preferences, and persistent diagnosis history.'
    'Gemini integration supports structured JSON outputs for disease, crop, fertilizer, and chat workflows.'
    'The project includes PWA support, responsive layouts, mobile camera capture, and sharing support.'
    'Production build completed successfully during verification.'
    'A main improvement area is bundle size, since the generated JavaScript bundle is relatively large.'
  ) -Left 80 -Top 150 -Width 1120 -Height 420
}

$root = Split-Path -Parent $PSScriptRoot
$pngDir = Join-Path $root 'docs\diagrams\png'
$outDir = Join-Path $root 'docs\presentation'
$outFile = Join-Path $outDir 'BHOOMI-System-Design.pptx'

New-Item -ItemType Directory -Force -Path $outDir | Out-Null

$ppt = New-Object -ComObject PowerPoint.Application
$presentation = $ppt.Presentations.Add()
$presentation.PageSetup.SlideSize = 15

$slides = $presentation.Slides

$slide = $slides.Add($slides.Count + 1, 12)
$slide.Background.Fill.ForeColor.RGB = 0xEEF7EE
$title = $slide.Shapes.AddTextbox(1, 70, 120, 1100, 90)
$title.TextFrame.TextRange.Text = 'BHOOMI AI Farming Companion'
$title.TextFrame.TextRange.Font.Name = 'Aptos Display'
$title.TextFrame.TextRange.Font.Size = 30
$title.TextFrame.TextRange.Font.Bold = -1
$title.TextFrame.TextRange.Font.Color.RGB = 0x1A4A1A
$sub = $slide.Shapes.AddTextbox(1, 70, 230, 1000, 130)
$sub.TextFrame.TextRange.Text = "System Design, Architecture, Data Flow, and Implementation Presentation`rUsing project-specific diagram images generated from the source review"
$sub.TextFrame.TextRange.Font.Name = 'Aptos'
$sub.TextFrame.TextRange.Font.Size = 20
$sub.TextFrame.TextRange.Font.Color.RGB = 0x4E694E

$slide = $slides.Add($slides.Count + 1, 12)
Add-OverviewSlide -Slide $slide

$slide = $slides.Add($slides.Count + 1, 12)
Add-TitleText -Slide $slide -Title 'System Architecture' -Subtitle 'High-level interaction between UI, AI services, Firebase, and runtime delivery'
Add-ImageWithCaption -Slide $slide -ImagePath (Join-Path $pngDir 'system-architecture.png') -Caption 'Figure: Layered architecture of the BHOOMI platform.'

$slide = $slides.Add($slides.Count + 1, 12)
Add-TitleText -Slide $slide -Title 'Data Flow Diagram' -Subtitle 'How user inputs move through feature components, AI processing, storage, and output rendering'
Add-ImageWithCaption -Slide $slide -ImagePath (Join-Path $pngDir 'data-flow-diagram.png') -Caption 'Figure: High-level data movement inside the application.'

$slide = $slides.Add($slides.Count + 1, 12)
Add-TitleText -Slide $slide -Title 'Use Case Diagram' -Subtitle 'Primary user goals and connected platform services'
Add-ImageWithCaption -Slide $slide -ImagePath (Join-Path $pngDir 'use-case-diagram.png') -Caption 'Figure: Main interactions performed by the farmer within BHOOMI.'

$slide = $slides.Add($slides.Count + 1, 12)
Add-TitleText -Slide $slide -Title 'Component Diagram' -Subtitle 'Major React modules and the service dependencies they rely on'
Add-ImageWithCaption -Slide $slide -ImagePath (Join-Path $pngDir 'component-diagram.png') -Caption 'Figure: Component-level structure of the application.'

$slide = $slides.Add($slides.Count + 1, 12)
Add-TitleText -Slide $slide -Title 'Deployment Diagram' -Subtitle 'Runtime nodes across user devices, app host, and cloud services'
Add-ImageWithCaption -Slide $slide -ImagePath (Join-Path $pngDir 'deployment-diagram.png') -Caption 'Figure: Deployment view of browser clients, server layer, and external services.'

$slide = $slides.Add($slides.Count + 1, 12)
Add-TitleText -Slide $slide -Title 'Database Diagram' -Subtitle 'Main Firestore collections inferred from the application source'
Add-ImageWithCaption -Slide $slide -ImagePath (Join-Path $pngDir 'database-diagram.png') -Caption 'Figure: User, diagnosis, and feedback data organization.'

$slide = $slides.Add($slides.Count + 1, 12)
Add-ResultsSlide -Slide $slide

$presentation.SaveAs($outFile)
$presentation.Close()
$ppt.Quit()

Write-Output $outFile
