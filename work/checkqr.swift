import Foundation
import CoreImage
let ctx=CIContext(options:[.useSoftwareRenderer:true])
let scanner=CIDetector(ofType:CIDetectorTypeQRCode,context:ctx,options:[CIDetectorAccuracy:CIDetectorAccuracyHigh])!
let image=CIImage(contentsOf:URL(fileURLWithPath:CommandLine.arguments[1]))!
let output=scanner.features(in:image).compactMap{($0 as? CIQRCodeFeature)?.messageString}
print(output)
guard output==[CommandLine.arguments[2]] else {exit(1)}
