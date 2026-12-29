(function () {
  function diag(m) {
    var d = document.getElementById('diag');
    if (!d) {
      d = document.createElement('div');
      d.id = 'diag';
      d.style.cssText = 'position:fixed;top:70px;left:8px;right:8px;max-height:50vh;overflow:auto;z-index:99999;background:#fff;color:#000;border:3px solid red;padding:10px;font-size:13px;white-space:pre-wrap;word-break:break-all';
      document.body.appendChild(d);
    }
    d.textContent += m + '\n';
  }
  async function appel(route, corps) {
    diag('Appel ' + route);
    try {
      var r = await fetch(BACKEND + route, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps) });
      var t = await r.text();
      diag('Réponse ' + r.status + ' : ' + t.slice(0, 250));
      return r.ok;
    } catch (e) {
      diag('Serveur injoignable : ' + e.message);
      return false;
    }
  }
  window.pay = function () {
    if (!PI_OK) { toast('Ouvrez AGROSSIGNOL dans Pi Browser pour payer'); closeAll(); return; }
    if (!user) { toast('Connectez-vous d\'abord avec Pi'); closeAll(); return; }
    diag('Paiement lancé, produit ' + cur.id);
    Pi.createPayment({ amount: cur.price, memo: 'Achat : ' + cur.name + ' sur Agrossignol', metadata: { productId: cur.id, seller: cur.seller } }, {
      onReadyForServerApproval: function (id) { return appel('/payment/approve', { paymentId: id }); },
      onReadyForServerCompletion: async function (id, txid) {
        if (await appel('/payment/complete', { paymentId: id, txid: txid })) { closeAll(); toast('Commande réussie, merci !'); }
      },
      onCancel: function () { diag('Paiement annulé ou expiré'); closeAll(); },
      onError: function (e) { diag('Erreur Pi : ' + e.message); closeAll(); }
    });
  };
})();
