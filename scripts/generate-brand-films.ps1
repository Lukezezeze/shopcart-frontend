# Generate brand showcase films and posters.
# Usage: powershell -ExecutionPolicy Bypass -File ./scripts/generate-brand-films.ps1
# Requires ffmpeg on PATH.
# Output: public/videos/brand-<slug>.mp4 and public/images/brands/<slug>.jpg

$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$imageDir = Join-Path $root 'public\images'
$videoDir = Join-Path $root 'public\videos'
$posterDir = Join-Path $root 'public\images\brands'

New-Item -ItemType Directory -Force $videoDir | Out-Null
New-Item -ItemType Directory -Force $posterDir | Out-Null

$films = @(
  @{ slug = 'staples';         images = @('macbook-pro-13', 'ipad-mini', 'laptop-sleeve-green') },
  @{ slug = 'sprouts';         images = @('supreme-water-bottle', 'homepod-mini', 'flower-laptop-sleeve') },
  @{ slug = 'grocery-outlet';  images = @('homepod-mini', 'flower-laptop-sleeve', 'supreme-water-bottle') },
  @{ slug = 'mollie-stones';   images = @('laptop-sleeve-terracotta', 'laptop-sleeve-green', 'ipad-mini') },
  @{ slug = 'sports-basement'; images = @('supreme-water-bottle', 'airpods-max', 'laptop-sleeve-terracotta') },
  @{ slug = 'container-store'; images = @('laptop-sleeve-green', 'laptop-sleeve-terracotta', 'homepod-mini') },
  @{ slug = 'target';          images = @('flower-laptop-sleeve', 'airpods-max', 'ipad-mini') },
  @{ slug = 'bevmo';           images = @('homepod-mini', 'flower-laptop-sleeve', 'laptop-sleeve-terracotta') }
)

$segmentFilter = "scale=1600:900:force_original_aspect_ratio=increase,crop=1600:900," +
  "zoompan=z='min(zoom+0.0008,1.12)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=90:s=1280x720:fps=25," +
  "trim=duration=3.6,setpts=PTS-STARTPTS,eq=contrast=1.06:saturation=1.04"

foreach ($film in $films) {
  $slug = $film.slug
  $inputs = @()
  $chains = @()

  for ($i = 0; $i -lt 3; $i++) {
    $source = Join-Path $imageDir ($film.images[$i] + '.jpg')
    if (-not (Test-Path $source)) { throw "Missing asset: $source" }
    $inputs += @('-loop', '1', '-framerate', '25', '-t', '3.6', '-i', $source)
    $chains += "[$i`:v]$segmentFilter[v$i]"
  }

  $filter = ($chains -join ';') +
    ";[v0][v1]xfade=transition=fade:duration=0.6:offset=3.0[x1]" +
    ";[x1][v2]xfade=transition=fade:duration=0.6:offset=6.0[x2]" +
    ";[x2]noise=alls=5:allf=t+u,vignette=PI/5,format=yuv420p[v]"

  $outVideo = Join-Path $videoDir "brand-$slug.mp4"
  $outPoster = Join-Path $posterDir "$slug.jpg"

  Write-Host "-> $slug"
  & ffmpeg -y -hide_banner -loglevel error @inputs -filter_complex $filter -map '[v]' -t 9.6 -an `
    -c:v libx264 -crf 27 -preset veryfast -movflags +faststart $outVideo

  if ($LASTEXITCODE -ne 0) { throw "ffmpeg failed for video: $slug" }

  & ffmpeg -y -hide_banner -loglevel error -ss 2 -i $outVideo -frames:v 1 -q:v 4 $outPoster
  if ($LASTEXITCODE -ne 0) { throw "ffmpeg failed for poster: $slug" }
}

Write-Host "Done: $($films.Count) brand films"
