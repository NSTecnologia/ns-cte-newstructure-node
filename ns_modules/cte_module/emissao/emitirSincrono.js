const statusProcessamento = require('./statusProcessamento')
const download = require('./download')
const emitir = require('./emitir')
const configParceiro = require('../../../configParceiro')

// Endpoints baseados no NSSuite e na sua solicitação
const URL_CTE_NORMAL = "https://cte.v2.ns.eti.br/cte/issue";
const URL_CTE_SIMPLIFICADO = "https://cte.v2.ns.eti.br/cte/issuesimp";

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

class ResponseSincrono {
    constructor(statusEnvio, statusConsulta, statusDownload, cStat, motivo, xMotivo, nsRec, chCTe, nProt, xml, json, pdf, erros) {
        this.statusEnvio = statusEnvio;
        this.statusConsulta = statusConsulta;
        this.statusDownload = statusDownload;
        this.cStat = cStat;
        this.motivo = motivo;
        this.xMotivo = xMotivo;
        this.nsRec = nsRec;
        this.chCTe = chCTe;
        this.nProt = nProt;
        this.xml = xml;
        this.json = json;
        this.pdf = pdf;
        this.erros = erros;
    }
}

// Método para CTe Normal
async function emitirCTeSincrono(conteudo, tpAmb, tpDown, CNPJLicenca, caminhoSalvar) {
    return await processarEmissao(URL_CTE_NORMAL, conteudo, tpAmb, tpDown, CNPJLicenca, caminhoSalvar);
}

// Método para CTe Simplificado (Novo Endpoint)
async function emitirCTeSimplificado(conteudo, tpAmb, tpDown, CNPJLicenca, caminhoSalvar) {
    return await processarEmissao(URL_CTE_SIMPLIFICADO, conteudo, tpAmb, tpDown, CNPJLicenca, caminhoSalvar);
}

// Função central que mantém a lógica de reconsulta e download
async function processarEmissao(url, conteudo, tpAmb, tpDown, CNPJLicenca, caminhoSalvar) {
    let respostaSincrona = new ResponseSincrono();
    
    // Envia para o endpoint específico (Normal ou Simplificado)
    let emissaoResponse = await emitir.sendPostRequest(conteudo, url);

    let CNPJLic = (CNPJLicenca == "") ? configParceiro.CNPJ : CNPJLicenca;

    if ((emissaoResponse.status == 200) || (emissaoResponse.status == -409)) {
        respostaSincrona.statusEnvio = emissaoResponse.status;
        
        let statusBody = new statusProcessamento.Body(
            CNPJLic,
            emissaoResponse.nsRec,
            tpAmb
        );

        let statusResponse;
        let tentativas = 0;
        const maxTentativas = 5;

        // Mantém a reconsulta de 5x a cada 5 segundos
        while (tentativas < maxTentativas) {
            statusResponse = await statusProcessamento.sendPostRequest(statusBody);
            
            if (statusResponse.status == -6 && statusResponse.xMotivo.includes("Documento em processamento")) {
                tentativas++;
                if (tentativas < maxTentativas) {
                    await delay(5000); 
                    continue;
                }
            }
            break; 
        }

        respostaSincrona.statusConsulta = statusResponse.status;

        if (statusResponse.status == 200) {
            respostaSincrona.cStat = statusResponse.cStat;
            respostaSincrona.xMotivo = statusResponse.xMotivo;
            respostaSincrona.motivo = statusResponse.motivo;
            respostaSincrona.nsRec = emissaoResponse.nsRec;

            if ((statusResponse.cStat == 100) || (statusResponse.cStat == 150)) {
                respostaSincrona.chCTe = statusResponse.chCTe;
                respostaSincrona.nProt = statusResponse.nProt;

                let downloadBody = new download.Body(
                    statusResponse.chCTe,
                    tpDown,
                    tpAmb
                );

                let downloadResponse = await download.sendPostRequest(downloadBody, caminhoSalvar);

                if (downloadResponse.status == 200) {
                    respostaSincrona.statusDownload = downloadResponse.status;
                    respostaSincrona.xml = downloadResponse.xml;
                    respostaSincrona.json = downloadResponse.json;
                    respostaSincrona.pdf = downloadResponse.pdf;
                } else {
                    respostaSincrona.motivo = downloadResponse.motivo;
                }
            } else {
                respostaSincrona.motivo = statusResponse.motivo;
                respostaSincrona.xMotivo = statusResponse.xMotivo;
            }
        }
        else if (statusResponse.status == -2) {
            respostaSincrona.cStat = statusResponse.cStat;
            respostaSincrona.erros = statusResponse.erro;
        }
        else {
            respostaSincrona.motivo = statusResponse.motivo;
        }
    }
    else {
        // Validação de erros de emissão
        if ((emissaoResponse.status == -4) || (emissaoResponse.status == -2)) {
            respostaSincrona.motivo = emissaoResponse.motivo;
            try { respostaSincrona.erros = emissaoResponse.erros; } catch (error) { console.log(error); }
        }
        else {
            try { respostaSincrona.motivo = emissaoResponse.motivo; }
            catch (error) { respostaSincrona.motivo = JSON.stringify("ERRO: " + error + "\r\n" + emissaoResponse); }
        }
    }

    return respostaSincrona;
}

module.exports = { ResponseSincrono, emitirCTeSincrono, emitirCTeSimplificado }