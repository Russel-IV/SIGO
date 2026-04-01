const GES_CATALOG = [
    {
        tipo: "Cáncer cérvico uterino",
        sexo: [1],
        edadMinima: 25,
        edadMaxima: 65,
        diagnosticos: [
            "C53", "C530", "C531", "C532", "C533", "C534", "C535", "C536", "C537", "C538", "C539"
        ],
    },
    {
        tipo: "Alivio del dolor y cuidados paliativos por cáncer avanzado",
        sexo: [0, 1],
        edadMinima: 0, // edad para que funcione la funcion detectarGes
        edadMaxima: 120, // edad para que funcione la funcion detectarGes
        diagnosticos: [  //diagnostico creado simplemente para poder manejar la logica de la funcion detectarGes
            "ABC"
        ],
    },
    {
        tipo: "Cáncer de mama",
        sexo: [0, 1],
        edadMinima: 15,
        edadMaxima: 120, // edad para que funcione la funcion detectarGes
        diagnosticos: [
            "C50", "C500", "C501", "C502", "C503", "C504", "C505", "C506", "C507", "C508", "C509",
        ],
    },
    {
        tipo: "Cáncer en personas menores de 15 años - Leucemias",
        sexo: [0, 1],
        edadMinima: 0, // edad para que funcione la funcion detectarGes
        edadMaxima: 15,
        diagnosticos: [
            "C91", "C910", "C911", "C912", "C913", "C914", "C915", "C916", "C917", "C918", "C919",
            "C92", "C920", "C921", "C922", "C923", "C924", "C925", "C926", "C927", "C928", "C929",
            "C93", "C930", "C931", "C932", "C933", "C934", "C935", "C936", "C937", "C938", "C939",
            "C94", "C940", "C941", "C942", "C943", "C944", "C945", "C946", "C947", "C948", "C949",
            "C95", "C950", "C951", "C952", "C953", "C954", "C955", "C956", "C957", "C958", "C959",
        ],
    },
    {
        tipo: "Cáncer en personas menores de 15 años - Linfomas y/o tumores sólidos",
        sexo: [0, 1],
        edadMinima: 0, // edad para que funcione la funcion detectarGes
        edadMaxima: 15,
        diagnosticos: [
            "C71", "C710", "C711", "C712", "C713", "C714", "C715", "C716", "C717", "C718", "C719",
            "C72", "C720", "C721", "C722", "C723", "C724", "C725", "C726", "C727", "C728", "C729",
            "C76", "C760", "C761", "C762", "C763", "C764", "C765", "C766", "C767", "C768", "C769",
            "C80", "C800", "C801", "C802", "C803", "C804", "C805", "C806", "C807", "C808", "C809",
            "C81", "C810", "C811", "C812", "C813", "C814", "C815", "C816", "C817", "C818", "C819",
            "C82", "C820", "C821", "C822", "C823", "C824", "C825", "C826", "C827", "C828", "C829",
            "C83", "C830", "C831", "C832", "C833", "C834", "C835", "C836", "C837", "C838", "C839",
            "C84", "C840", "C841", "C842", "C843", "C844", "C845", "C846", "C847", "C848", "C849",
            "C85", "C850", "C851", "C852", "C853", "C854", "C855", "C856", "C857", "C858", "C859",
            "C86", "C860", "C861", "C862", "C863", "C864", "C865", "C866", "C867", "C868", "C869",
            "C96", "C960", "C961", "C962", "C963", "C964", "C965", "C966", "C967", "C968", "C969",
        ],
    },
    {
        tipo: "Cáncer de testículo en personas de 15 años y más",
        sexo: [0],
        edadMinima: 15,
        edadMaxima: 120, // edad para que funcione la funcion detectarGes
        diagnosticos: [
            "C62", "C620", "C621", "C622", "C623", "C624", "C625", "C626", "C627", "C628", "C629",
        ],
    },
    {
        tipo: "Linfomas en personas de 15 años y más",
        sexo: [0],
        edadMinima: 15,
        edadMaxima: 120, // edad para que funcione la funcion detectarGes
        diagnosticos: [
            "C81", "C810", "C811", "C812", "C813", "C814", "C815", "C816", "C817", "C818", "C819",
            "C82", "C820", "C821", "C822", "C823", "C824", "C825", "C826", "C827", "C828", "C829",
            "C83", "C830", "C831", "C832", "C833", "C834", "C835", "C836", "C837", "C838", "C839",
            "C84", "C840", "C841", "C842", "C843", "C844", "C845", "C846", "C847", "C848", "C849",
            "C85", "C850", "C851", "C852", "C853", "C854", "C855", "C856", "C857", "C858", "C859",
            "C86", "C860", "C861", "C862", "C863", "C864", "C865", "C866", "C867", "C868", "C869",
            "C96", "C960", "C961", "C962", "C963", "C964", "C965", "C966", "C967", "C968", "C969",
        ],
    },
    {
        tipo: "Cáncer gástrico",
        sexo: [0, 1],
        edadMinima: 0, // edad para que funcione la funcion detectarGes
        edadMaxima: 120, // edad para que funcione la funcion detectarGes
        diagnosticos: [
            "C16", "C160", "C161", "C162", "C163", "C164", "C165", "C166", "C167", "C168", "C169",
        ],
    },
    {
        tipo: "Cáncer de próstata en personas de 15 años y más",
        sexo: [0],
        edadMinima: 15,
        edadMaxima: 120, // edad para que funcione la funcion detectarGes
        diagnosticos: [
            "C61", "C610", "C611", "C612", "C613", "C614", "C615", "C616", "C617", "C618", "C619",
        ],
    },
    {
        tipo: "Leucemia en personas de 15 años y más - Aguda",
        sexo: [0, 1],
        edadMinima: 15,
        edadMaxima: 120, // edad para que funcione la funcion detectarGes
        diagnosticos: [
            "C910", "C912", "C920", "C912", "C922", "C924", "C925", "C930", "C932", "C940", "C942", "C950", "C952",
        ],
    },
    {
        tipo: "Leucemia en personas de 15 años y más - Crónica",
        sexo: [0, 1],
        edadMinima: 15,
        edadMaxima: 120, // edad para que funcione la funcion detectarGes
        diagnosticos: [
            "C911", "C921", "C931", "C941", "C951",
        ],
    },
    {
        tipo: "Cáncer colorectal en personas de 15 años y más",
        sexo: [0, 1],
        edadMinima: 15,
        edadMaxima: 120, // edad para que funcione la funcion detectarGes
        diagnosticos: [
            "C18", "C180", "C181", "C182", "C183", "C184", "C185", "C186", "C187", "C188", "C189",
            "C19", "C190", "C191", "C192", "C193", "C194", "C195", "C196", "C197", "C198", "C199",
            "C20", "C200", "C201", "C202", "C203", "C204", "C205", "C206", "C207", "C208", "C209",
        ],
    },
    {
        tipo: "Cáncer de ovario epitelial",
        sexo: [1],
        edadMinima: 0, // edad para que funcione la funcion detectarGes
        edadMaxima: 120, // edad para que funcione la funcion detectarGes
        diagnosticos: [
            "C56", "C560", "C561", "C562", "C563", "C564", "C565", "C566", "C567", "C568", "C569",
            "C796", "C570"
        ],
    },
    {
        tipo: "Cáncer vesical en personas de 15 años y más",
        sexo: [0, 1],
        edadMinima: 15,
        edadMaxima: 120, // edad para que funcione la funcion detectarGes
        diagnosticos: [
            "C67", "C670", "C671", "C672", "C673", "C674", "C675", "C676", "C677", "C678", "C679",
        ],
    },
    {
        tipo: "Osteosarcoma en personas de 15 años y más",
        sexo: [0, 1],
        edadMinima: 15,
        edadMaxima: 120, // edad para que funcione la funcion detectarGes
        diagnosticos: [
            "C40", "C400", "C401", "C402", "C403", "C404", "C405", "C406", "C407", "C408", "C409",
            "C41", "C410", "C411", "C412", "C413", "C414", "C415", "C416", "C417", "C418", "C419",
        ],
    },
    {
        tipo: "Cáncer de pulmón en personas de 15 años y más",
        sexo: [0, 1],
        edadMinima: 15,
        edadMaxima: 120, // edad para que funcione la funcion detectarGes
        diagnosticos: [
            "C780"
        ],
    },
    {
        tipo: "Cáncer de tiroides en personas de 15 años y más",
        sexo: [0, 1],
        edadMinima: 15,
        edadMaxima: 120, // edad para que funcione la funcion detectarGes
        diagnosticos: [
            "C73", "C730", "C731", "C732", "C733", "C734", "C735", "C736", "C737", "C738", "C739"
        ],
    },
    {
        tipo: "Cáncer renal en personas de 15 años y más",
        sexo: [0, 1],
        edadMinima: 15,
        edadMaxima: 120, // edad para que funcione la funcion detectarGes
        diagnosticos: [
            "C64", "C640", "C641", "C642", "C643", "C644", "C645", "C646", "C647", "C648", "C649",
            "C65", "C650", "C651", "C652", "C653", "C654", "C655", "C656", "C657", "C658", "C659",
            "C66", "C660", "C661", "C662", "C663", "C664", "C665", "C666", "C667", "C668", "C669",
        ],
    },
    {
        tipo: "Mieloma múltiple en personas de 15 años y más",
        sexo: [0, 1],
        edadMinima: 15,
        edadMaxima: 120, // edad para que funcione la funcion detectarGes
        diagnosticos: [
            "C90", "C900", "C901", "C902", "C903", "C904", "C905", "C906", "C907", "C908", "C909",
        ],
    },
];

// Detección GES
export function detectarGES(sexo, edad, diagnostico) {
    const gesEncontrado = GES_CATALOG.find((ges) => {
        const sexoCoincide = ges.sexo === null || ges.sexo.includes(sexo);
        //console.log(sexoCoincide)
        const edadCoincide = edad >= ges.edadMinima && edad <= ges.edadMaxima;
        console.log(edadCoincide)
        const diagnosticoCoincide = Array.isArray(ges.diagnosticos) && ges.diagnosticos.some((d) =>
            diagnostico.includes(d)
        );
    
        return sexoCoincide && edadCoincide && diagnosticoCoincide;
    });

    return gesEncontrado ? gesEncontrado.tipo : "no puede";
}

export default {
    detectarGES,
};