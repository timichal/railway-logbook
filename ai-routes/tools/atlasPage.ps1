# Renders pages of the railway atlas (ai-routes/data/atlas/era.pdf) as PNG, with Windows' own PDF reader:
#   powershell -ExecutionPolicy Bypass -File ai-routes/tools/atlasPage.ps1 <folder for the images> 76 116
# The numbers are the ones printed on the maps. Its text: pdftotext -enc UTF-8 -layout -f 82 -l 82 (map 76)
param([Parameter(Mandatory)][string]$Out, [Parameter(Mandatory, ValueFromRemainingArguments)][int[]]$Maps)
$ErrorActionPreference = "Stop"
$offset = 6 # map 76 is page 82 of the file
Add-Type -AssemblyName System.Runtime.WindowsRuntime
[void][Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]
[void][Windows.Data.Pdf.PdfDocument, Windows.Data.Pdf, ContentType = WindowsRuntime]
[void][Windows.Storage.Streams.InMemoryRandomAccessStream, Windows.Storage.Streams, ContentType = WindowsRuntime]
$asTask = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq "AsTask" -and $_.GetParameters().Count -eq 1 }
$ofOperation = @($asTask | Where-Object { $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
$ofAction = @($asTask | Where-Object { $_.GetParameters()[0].ParameterType.Name -eq "IAsyncAction" })[0]
function Wait-Operation($Operation, $Type) {
  $task = $ofOperation.MakeGenericMethod($Type).Invoke($null, @($Operation))
  [void]$task.Wait(60000)
  $task.Result
}
$pdf = (Resolve-Path "$PSScriptRoot/../data/atlas/era.pdf").Path
$folder = (New-Item -ItemType Directory -Force $Out).FullName
$file = Wait-Operation ([Windows.Storage.StorageFile]::GetFileFromPathAsync($pdf)) ([Windows.Storage.StorageFile])
$atlas = Wait-Operation ([Windows.Data.Pdf.PdfDocument]::LoadFromFileAsync($file)) ([Windows.Data.Pdf.PdfDocument])
foreach ($map in $Maps) {
  $page = $atlas.GetPage($map + $offset - 1)
  $options = New-Object Windows.Data.Pdf.PdfPageRenderOptions
  $options.DestinationWidth = 2000
  $stream = New-Object Windows.Storage.Streams.InMemoryRandomAccessStream
  [void]$ofAction.Invoke($null, @($page.RenderToStreamAsync($stream, $options))).Wait(60000)
  $png = [IO.File]::Create("$folder\map$map.png")
  [System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($stream.GetInputStreamAt(0)).CopyTo($png)
  $png.Close()
  "$folder\map$map.png"
}
