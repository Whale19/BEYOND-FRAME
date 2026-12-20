import Foundation
import CoreImage
import AppKit
let msg=CommandLine.arguments[1]
let filter = CIFilter(name:"CIQRCodeGenerator")!
filter.setValue(msg.data(using:.utf8)!,forKey:"inputMessage")
filter.setValue("Q",forKey:"inputCorrectionLevel")
let raw=filter.outputImage!
let w=Int(raw.extent.width)
print(w,raw.extent)
let ctx=CIContext(options:[.useSoftwareRenderer:true])
var bits=[UInt8](repeating:255,count:w*w*4)
ctx.render(raw,toBitmap:&bits,rowBytes:w*4,bounds:raw.extent,format:.RGBA8,colorSpace:CGColorSpaceCreateDeviceRGB())
print(Set(bits),bits.filter{$0==0}.count)
guard bits.contains(0) && bits.contains(255) else {exit(1)}
let size=(w+8)*20
let rep=NSBitmapImageRep(bitmapDataPlanes:nil,pixelsWide:size,pixelsHigh:size,bitsPerSample:8,samplesPerPixel:1,hasAlpha:false,isPlanar:false,colorSpaceName:.deviceWhite,bytesPerRow:size,bitsPerPixel:8)!
let ptr=rep.bitmapData!
for i in 0..<size {for j in 0..<size {let row=i/20-4,col=j/20-4;ptr[i*size+j]=(row>=0 && col>=0 && row<w && col<w) ? bits[(row*w+col)*4] : 255}}
let data=rep.representation(using:.png,properties:[:])!
try data.write(to:URL(fileURLWithPath:CommandLine.arguments[2]))
