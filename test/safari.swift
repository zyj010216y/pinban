// 用 Mac 自带的 WebKit（Safari 内核）开一页，跑一段脚本：safari <网址> <宽> <高> <脚本文件> <截图前缀> [参数 JSON]。由 walk.mjs 编译、调用
import Cocoa
import WebKit
let a = CommandLine.arguments, url = URL(string: a[1])!, W = Double(a[2])!, H = Double(a[3])!, code = try! String(contentsOfFile: a[4], encoding: .utf8), pre = a[5], arg = a.count > 6 ? a[6] : "{}"
final class D: NSObject, WKNavigationDelegate, WKScriptMessageHandlerWithReply, WKScriptMessageHandler {
  var v: WKWebView!, done = false
  func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) { print("页面报错", m.body); fflush(stdout) }
  func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage, replyHandler: @escaping (Any?, String?) -> Void) { let n = m.body as? String ?? "x"; let s = WKSnapshotConfiguration(); s.afterScreenUpdates = true; v.takeSnapshot(with: s) { img, e in if let t = img?.tiffRepresentation, let b = NSBitmapImageRep(data: t), let d = b.representation(using: .png, properties: [:]) { try? d.write(to: URL(fileURLWithPath: pre + n + ".png")) }; replyHandler(1, nil) } }
  func webView(_ w: WKWebView, didFinish n: WKNavigation!) { if done { return }; done = true; w.callAsyncJavaScript(code, arguments: ["ARG": arg], in: nil, in: .page) { r in switch r { case .success(let x): print(x); case .failure(let e): print("脚本没跑完", (e as NSError).userInfo["WKJavaScriptExceptionMessage"] ?? e) }; fflush(stdout); exit(0) } }
  func webView(_ w: WKWebView, didFail n: WKNavigation!, withError e: Error) { print("打不开", e); exit(1) }
  func webView(_ w: WKWebView, didFailProvisionalNavigation n: WKNavigation!, withError e: Error) { print("打不开", e); exit(1) }
}
let app = NSApplication.shared; app.setActivationPolicy(.prohibited); let d = D(), c = WKWebViewConfiguration(); c.websiteDataStore = .nonPersistent(); c.mediaTypesRequiringUserActionForPlayback = []
c.userContentController.addScriptMessageHandler(d, contentWorld: .page, name: "shot"); c.userContentController.add(d, name: "err")
c.userContentController.addUserScript(WKUserScript(source: "addEventListener('error',e=>{webkit.messageHandlers.err.postMessage(String(e.message||e.target?.src||e)+' '+(e.filename||'').split('/').pop()+':'+(e.lineno||''))},true);addEventListener('unhandledrejection',e=>{webkit.messageHandlers.err.postMessage('没接住 '+String(e.reason))});", injectionTime: .atDocumentStart, forMainFrameOnly: true))
let v = WKWebView(frame: NSRect(x: 0, y: 0, width: W, height: H), configuration: c); d.v = v; v.navigationDelegate = d
let sel = NSSelectorFromString("_setWindowOcclusionDetectionEnabled:"); if v.responds(to: sel) { typealias F = @convention(c) (AnyObject, Selector, Bool) -> Void; unsafeBitCast(v.method(for: sel), to: F.self)(v, sel, false) }
let w = NSWindow(contentRect: NSRect(x: -4000, y: -4000, width: W, height: H), styleMask: [.borderless], backing: .buffered, defer: false); w.contentView = v; w.ignoresMouseEvents = true; w.orderBack(nil)
v.load(URLRequest(url: url, cachePolicy: .reloadIgnoringLocalAndRemoteCacheData)); DispatchQueue.main.asyncAfter(deadline: .now() + 110) { print("超时"); exit(2) }; app.run()
