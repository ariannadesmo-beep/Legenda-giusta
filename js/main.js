/************************************************************
 * MAIN.JS – VERSIONE MODIFICATA CON LABEL SEMANTICHE GRUPPI *
 ************************************************************/

var sigInst, canvas, $GP;

// === LABEL PERSONALIZZATE DEI GRUPPI ===
var groupLabels = {
  1: "Strumento",
  2: "Approccio",
  3: "Scopo",
  4: "Metodo",
  5: "Fenomeno",
  6: "Scala"
};

// Load configuration file
var config = {};

// For debug allow a config=file.json parameter to specify the config
function GetQueryStringParams(sParam, defaultVal) {
  var sPageURL = "" + window.location;
  if (sPageURL.indexOf("?") === -1) return defaultVal;
  sPageURL = sPageURL.substr(sPageURL.indexOf("?") + 1);
  var sURLVariables = sPageURL.split('&');
  for (var i = 0; i < sURLVariables.length; i++) {
    var sParameterName = sURLVariables[i].split('=');
    if (sParameterName[0] == sParam) return sParameterName[1];
  }
  return defaultVal;
}

jQuery.getJSON(GetQueryStringParams("config", "config.json"), function (data) {
  config = data;

  if (config.type != "network") {
    alert("Invalid configuration settings.");
    return;
  }

  $(document).ready(setupGUI(config));
});

// Utility
Object.size = function (obj) {
  var size = 0;
  for (var key in obj) {
    if (obj.hasOwnProperty(key)) size++;
  }
  return size;
};

// INIT SIGMA
function initSigma(config) {
  var data = config.data;

  var drawProps = config.sigma?.drawingProperties || {
    defaultLabelColor: "#000",
    defaultLabelSize: 14,
    labelThreshold: 10,
    defaultEdgeType: "curve"
  };

  var graphProps = config.sigma?.graphProperties || {
    minNodeSize: 1,
    maxNodeSize: 7,
    minEdgeSize: 0.2,
    maxEdgeSize: 0.5
  };

  var mouseProps = config.sigma?.mouseProperties || {
    minRatio: 0.75,
    maxRatio: 20
  };

  sigInst = sigma.init(document.getElementById("sigma-canvas"))
    .drawingProperties(drawProps)
    .graphProperties(graphProps)
    .mouseProperties(mouseProps);

  sigInst.active = false;
  sigInst.neighbors = {};

  function dataReady() {
    sigInst.clusters = {};

    sigInst.iterNodes(function (n) {
      if (!sigInst.clusters[n.color]) {
        sigInst.clusters[n.color] = [];
      }
      sigInst.clusters[n.color].push(n.id);
    });

    sigInst.draw();
    configSigmaElements(config);
  }

  if (data.indexOf("gexf") > 0 || data.indexOf("xml") > 0)
    sigInst.parseGexf(data, dataReady);
  else
    sigInst.parseJson(data, dataReady);
}

// GUI
function setupGUI(config) {
  $("#title").html("<h2>" + config.text.title + "</h2>");
  $("#titletext").html(config.text.intro);
  if (config.text.more) $("#information").html(config.text.more);

  $GP = { calculating: false, showgroup: false };
  $GP.cluster = new Cluster($("#attributeselect"));

  initSigma(config);
}

// === PARTE CHIAVE: LEGENDA + GROUP SELECTOR ===
function configSigmaElements(config) {

  var legendHtml = [];
  var color;
  var index = 1;

  for (color in sigInst.clusters) {
    var label = groupLabels[index] || ("Gruppo " + index);
    var size = sigInst.clusters[color].length;

    legendHtml.push(
      '<div style="line-height:13px">' +
      '<span style="display:inline-block;width:30px;height:10px;background:' + color +
      ';margin-right:6px;border:1px solid #fff"></span>' +
      label + ' (' + size + ' nodi)' +
      '</div>'
    );

    index++;
  }

  $(".colours").next().html(legendHtml.join(""));
  $GP.cluster.content(legendHtml.join(""));
}

// CLUSTER SELECTOR
function Cluster(element) {
  this.cluster = element;
  this.list = element.find(".list");

  this.content = function (html) {
    this.list.html(html);
  };
}
