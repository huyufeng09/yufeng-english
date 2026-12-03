$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$dataPath = Join-Path $root "src\data\listening.json"
$outputDirectory = Join-Path $root "public\audio"

$tracks = Get-Content -LiteralPath $dataPath -Raw | ConvertFrom-Json
$voice = New-Object -ComObject SAPI.SpVoice
$voices = $voice.GetVoices()
$englishVoice = $null

for ($index = 0; $index -lt $voices.Count; $index += 1) {
  $candidate = $voices.Item($index)
  if ($candidate.GetDescription() -match "English \(United States\)") {
    $englishVoice = $candidate
    break
  }
}

if (-not $englishVoice) {
  throw "No English (United States) SAPI voice was found."
}

$voice.Voice = $englishVoice
$voice.Rate = -1
$voice.Volume = 100

if (-not (Test-Path -LiteralPath $outputDirectory)) {
  New-Item -ItemType Directory -Path $outputDirectory | Out-Null
}

function Write-SpeechWave {
  param(
    [Parameter(Mandatory = $true)][string]$Text,
    [Parameter(Mandatory = $true)][string]$Path
  )

  $stream = New-Object -ComObject SAPI.SpFileStream
  $stream.Open($Path, 3, $false)
  $voice.AudioOutputStream = $stream
  $null = $voice.Speak($Text, 0)
  $stream.Close()
  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($stream) | Out-Null
}

foreach ($track in $tracks) {
  $fullText = ($track.sentences | ForEach-Object { $_.text }) -join " "
  $fullPath = Join-Path $outputDirectory "$($track.id).wav"
  Write-SpeechWave -Text $fullText -Path $fullPath

  for ($index = 0; $index -lt $track.sentences.Count; $index += 1) {
    $sentencePath = Join-Path $outputDirectory "$($track.id)-s$($index + 1).wav"
    Write-SpeechWave -Text $track.sentences[$index].text -Path $sentencePath
  }

  Write-Host "Generated audio for $($track.id)"
}

[System.Runtime.InteropServices.Marshal]::ReleaseComObject($voice) | Out-Null
