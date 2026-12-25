import Capacitor
import Foundation
import GoogleMobileAds
import UIKit
import UserMessagingPlatform

/// Google AdMob köprüsü. JS tarafı: src/reklam.ts
/// Reklamlar kişiselleştirilmez (npa=1) ve takip izni (ATT) istenmez.
@objc(ReklamPlugin)
public class ReklamPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "ReklamPlugin"
    public let jsName = "Reklam"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "baslat", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "gizlilik", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "yukle", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "goster", returnType: CAPPluginReturnPromise)
    ]

    private var kutu: ReklamKutusu?

    /// AB onay formunu gerekirse gösterir, sonra SDK'yı açar.
    @objc func baslat(_ call: CAPPluginCall) {
        Task { @MainActor in
            let onay = ConsentInformation.shared
            do {
                try await onay.requestConsentInfoUpdate(with: RequestParameters())
                if let vc = self.bridge?.viewController { try await ConsentForm.loadAndPresentIfRequired(from: vc) }
            } catch {
                CAPLog.print("Reklam onayı: \(error.localizedDescription)")
            }
            let olur = onay.canRequestAds
            if olur, self.kutu == nil {
                MobileAds.shared.requestConfiguration.maxAdContentRating = .general
                await MobileAds.shared.start()
                self.kutu = ReklamKutusu()
            }
            call.resolve(["olur": olur, "gizlilik": onay.privacyOptionsRequirementStatus == .required])
        }
    }

    @objc func gizlilik(_ call: CAPPluginCall) {
        Task { @MainActor in
            guard let vc = self.bridge?.viewController else { call.reject("vc"); return }
            do {
                try await ConsentForm.presentPrivacyOptionsForm(from: vc)
                call.resolve()
            } catch {
                call.reject(error.localizedDescription)
            }
        }
    }

    @objc func yukle(_ call: CAPPluginCall) {
        let birim = call.getString("birim") ?? "", odullu = call.getBool("odullu") ?? false
        Task { @MainActor in
            guard let kutu = self.kutu, !birim.isEmpty else { call.resolve(["hazir": false]); return }
            call.resolve(["hazir": await kutu.yukle(birim: birim, odullu: odullu)])
        }
    }

    @objc func goster(_ call: CAPPluginCall) {
        let odullu = call.getBool("odullu") ?? false
        Task { @MainActor in
            guard let kutu = self.kutu, let vc = self.bridge?.viewController else {
                call.resolve(["gosterildi": false, "kazandi": false])
                return
            }
            let s = await kutu.goster(odullu: odullu, vc: vc)
            call.resolve(["gosterildi": s.gosterildi, "kazandi": s.kazandi])
        }
    }
}

/// Gerçek AdMob birimi yalnız App Store kurulumunda kullanılır. TestFlight da release
/// derlemesidir; orada görülen gerçek reklam geçersiz trafik sayılıp hesabı askıya aldırabilir.
/// App Store makbuzunun adı "receipt", TestFlight'ınki "sandboxReceipt"tir.
enum ReklamGuvenligi {
    static func birim(_ gercek: String, odullu: Bool) -> String {
        if Bundle.main.appStoreReceiptURL?.lastPathComponent == "receipt" { return gercek }
        return odullu ? "ca-app-pub-3940256099942544/1712485313" : "ca-app-pub-3940256099942544/4411468910"
    }
}

@MainActor
final class ReklamKutusu: NSObject, FullScreenContentDelegate {
    typealias Sonuc = (gosterildi: Bool, kazandi: Bool)

    private var odul: (ad: RewardedAd, an: Date)?
    private var gecis: (ad: InterstitialAd, an: Date)?
    private var bekleyen: CheckedContinuation<Sonuc, Never>?
    private var kazandi = false

    /// Google yüklenen reklamı bir saat sonra geçersiz sayar.
    private func taze(_ an: Date?) -> Bool { an.map { Date().timeIntervalSince($0) < 55 * 60 } ?? false }

    private func istek() -> Request {
        let r = Request(), ek = Extras()
        ek.additionalParameters = ["npa": "1"]
        r.register(ek)
        return r
    }

    func yukle(birim: String, odullu: Bool) async -> Bool {
        do {
            if odullu {
                if !taze(odul?.an) { odul = (try await RewardedAd.load(with: ReklamGuvenligi.birim(birim, odullu: true), request: istek()), Date()) }
            } else if !taze(gecis?.an) {
                gecis = (try await InterstitialAd.load(with: ReklamGuvenligi.birim(birim, odullu: false), request: istek()), Date())
            }
            return true
        } catch {
            CAPLog.print("Reklam yüklenemedi: \(error.localizedDescription)")
            return false
        }
    }

    func goster(odullu: Bool, vc: UIViewController) async -> Sonuc {
        guard bekleyen == nil, vc.presentedViewController == nil else { return (false, false) }
        if odullu {
            guard taze(odul?.an), let ad = odul?.ad else { return (false, false) }
            odul = nil
            gosterilen = ad
            ad.fullScreenContentDelegate = self
            kazandi = false
            return await withCheckedContinuation { c in
                bekleyen = c
                ad.present(from: vc) { [weak self] in self?.kazandi = true }
            }
        }
        guard taze(gecis?.an), let ad = gecis?.ad else { return (false, false) }
        gecis = nil
        gosterilen = ad
        ad.fullScreenContentDelegate = self
        kazandi = false
        return await withCheckedContinuation { c in
            bekleyen = c
            ad.present(from: vc)
        }
    }

    /// Ekrandaki reklamı kapanana kadar bellekte tutar.
    private var gosterilen: AnyObject?

    private func bitir(_ gosterildi: Bool) {
        let c = bekleyen
        bekleyen = nil
        gosterilen = nil
        c?.resume(returning: (gosterildi, kazandi))
    }

    func adDidDismissFullScreenContent(_ ad: FullScreenPresentingAd) { bitir(true) }

    func ad(_ ad: FullScreenPresentingAd, didFailToPresentFullScreenContentWithError error: Error) {
        CAPLog.print("Reklam açılamadı: \(error.localizedDescription)")
        bitir(false)
    }
}
