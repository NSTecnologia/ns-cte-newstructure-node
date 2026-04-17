const nsAPI = require('../../api_module/nsAPI')
const url = "https://cte.v2.ns.eti.br/cte/issueStatus"

class Body {
    constructor(CNPJ, nsRec, tpAmb) {
        this.CNPJ = CNPJ;
        this.nsRec = nsRec;
        this.tpAmb = tpAmb
    }
}

class Response {
    constructor({ status, motivo, chCTe, cStat, xMotivo, xml, nProt, dhRecbto, erro }) {
        this.status = status;
        this.motivo = motivo;
        this.chCTe = chCTe;
        this.cStat = cStat;
        this.xMotivo = xMotivo;
        this.nProt = nProt;
        this.xml = xml;
        this.dhRecbto = dhRecbto;
        this.erro = erro
    }
}

async function sendPostRequest(body) {

    try {
        let responseAPI = new Response(await nsAPI.PostRequest(url, body))
        return responseAPI
    }

    catch (error) {
        gravarLinhaLog("[ERRO_CONSULTA_STATUS_PROCESSAMENTO]: " + error)
        return error
    }

}

module.exports = { Body, sendPostRequest }