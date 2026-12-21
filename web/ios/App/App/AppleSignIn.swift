// Apple ile giriş (App Store kuralı 4.8: uygulamada Google ile giriş olduğu için eşdeğer seçenek). Yerel eklenti, dış paket yok:
// topluluk eklentisi Capacitor 8'in Swift paketleriyle uyumlu değil. JS tarafı: web/src/mobile/apple.ts.
// Kimlik anahtarı Supabase'e signInWithIdToken ile verilir; nonce JS'te üretilir, buraya SHA-256 özeti gelir.
import UIKit
import Capacitor
import AuthenticationServices

@objc(AppleSignInPlugin)
public class AppleSignInPlugin: CAPPlugin, CAPBridgedPlugin, ASAuthorizationControllerDelegate, ASAuthorizationControllerPresentationContextProviding {
    public let identifier = "AppleSignInPlugin"
    public let jsName = "AppleSignIn"
    public let pluginMethods: [CAPPluginMethod] = [CAPPluginMethod(name: "authorize", returnType: CAPPluginReturnPromise)]
    private var pending: CAPPluginCall?

    @objc func authorize(_ call: CAPPluginCall) {
        let nonce = call.getString("nonce") ?? ""
        DispatchQueue.main.async {
            let request = ASAuthorizationAppleIDProvider().createRequest()
            request.requestedScopes = [.fullName, .email]
            if !nonce.isEmpty { request.nonce = nonce }
            let controller = ASAuthorizationController(authorizationRequests: [request])
            controller.delegate = self
            controller.presentationContextProvider = self
            self.pending = call
            controller.performRequests()
        }
    }

    public func presentationAnchor(for controller: ASAuthorizationController) -> ASPresentationAnchor {
        return self.bridge?.webView?.window ?? ASPresentationAnchor()
    }

    public func authorizationController(controller: ASAuthorizationController, didCompleteWithAuthorization authorization: ASAuthorization) {
        guard let call = pending else { return }
        pending = nil
        guard let cred = authorization.credential as? ASAuthorizationAppleIDCredential,
              let data = cred.identityToken, let token = String(data: data, encoding: .utf8) else {
            call.reject("Apple kimlik anahtarı alınamadı", "NO_TOKEN")
            return
        }
        call.resolve([
            "identityToken": token,
            "authorizationCode": cred.authorizationCode.flatMap { String(data: $0, encoding: .utf8) } ?? "",
            "givenName": cred.fullName?.givenName ?? "",
            "familyName": cred.fullName?.familyName ?? "",
            "email": cred.email ?? "",
        ])
    }

    public func authorizationController(controller: ASAuthorizationController, didCompleteWithError error: Error) {
        guard let call = pending else { return }
        pending = nil
        if let e = error as? ASAuthorizationError, e.code == .canceled {
            call.reject("Vazgeçildi", "CANCELED")
        } else {
            call.reject(error.localizedDescription, "FAILED")
        }
    }
}

/// Ana ekran: Capacitor köprüsü + uygulamanın kendi eklentileri (Main.storyboard bu sınıfı kullanır).
class MainViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(AppleSignInPlugin())
    }
}
