import Foundation
import CoreImage
import AppKit
let msg=CommandLine.arguments[1]
let filter = CIFilter(name:"CIQRCodeGenerator")!
filter.setValue(msg.data(using:.utf8)!,forKey:"inputMessage")
filter.setValue("Q",forKey:"inputCorrectionLevel")
let raw=filter.outputImage!
let rect=raw.extent.insetBy(dx:-5,dy:-5)
let q=raw.composited(over:CIImage(color:.white).cropped(to:rect)).transformed(by:CGAffineTransform(scaleX:22,y:22))
let ctx=CIContext(options:[.useSoftwareRenderer:true])
let data=ctx.pngRepresentation(of:q,format:.RGBA8,colorSpace:CGColorSpaceCreateDeviceRGB())!
try data.write(to:URL(fileURLWithPath:CommandLine.arguments[2]))
