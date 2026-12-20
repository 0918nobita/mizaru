// 流れの図 (列と手順) を描く。各ページの末尾で読み込む
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  function el(name, attrs, text) {
    var node = document.createElementNS(NS, name);
    Object.keys(attrs).forEach(function (key) { node.setAttribute(key, attrs[key]); });
    if (text !== undefined) node.textContent = text;
    return node;
  }

  /**
   * 列 (lanes) と手順 (steps) から、上から下へ進む図を作る
   * step: { from, to, label, cand?, via? }。from と to が同じなら、その列の中の処理として枠で表す
   */
  function sequence(containerId, lanes, steps) {
    var width = 880;
    var margin = 110;
    var top = 78;
    var gap = 50;
    var height = top + gap * (steps.length - 1) + 40;
    var svg = el('svg', { viewBox: '0 0 ' + width + ' ' + height, role: 'img', 'aria-label': lanes.join('、') + 'の間の流れ' });
    var spacing = (width - margin * 2) / (lanes.length - 1);
    var boxWidth = Math.min(168, spacing - 14);
    var laneX = lanes.map(function (_, index) {
      return margin + index * spacing;
    });

    lanes.forEach(function (name, index) {
      svg.appendChild(el('line', { class: 'life', x1: laneX[index], x2: laneX[index], y1: 42, y2: height - 8 }));
      svg.appendChild(el('rect', { class: 'lane', x: laneX[index] - boxWidth / 2, y: 8, width: boxWidth, height: 34, rx: 6 }));
      svg.appendChild(el('text', { class: 'title', x: laneX[index], y: 30, 'text-anchor': 'middle' }, name));
    });

    steps.forEach(function (step, index) {
      var y = top + gap * index;
      var isCandidate = step.cand === true;
      var suffix = isCandidate ? ' cand' : '';
      var x1 = laneX[step.from];
      var x2 = laneX[step.to];
      var numberX;

      if (step.from === step.to) {
        svg.appendChild(el('rect', { class: 'self' + suffix, x: x1 - boxWidth / 2, y: y - 15, width: boxWidth, height: 30, rx: 6 }));
        svg.appendChild(el('text', { x: x1 + 8, y: y + 4, 'text-anchor': 'middle' }, step.label));
        numberX = x1 - boxWidth / 2 + 14;
      } else {
        var direction = x2 > x1 ? 1 : -1;
        svg.appendChild(el('line', {
          class: 'flow' + suffix, x1: x1 + direction * 12, x2: x2 - direction * 2, y1: y, y2: y,
          'marker-end': isCandidate ? 'url(#ah-c)' : 'url(#ah)',
        }));
        if (step.via !== undefined) {
          svg.appendChild(el('circle', { class: 'self' + suffix, cx: laneX[step.via], cy: y, r: 5 }));
        }
        var labelX = step.via !== undefined ? (x1 + laneX[step.via]) / 2 + direction * 6 : (x1 + x2) / 2 + direction * 6;
        var crossesLane = step.via === undefined && Math.abs(step.to - step.from) > 1;
        if (crossesLane) {
          var labelWidth = step.label.length * 12.5 + 10;
          svg.appendChild(el('rect', { class: 'label-bg', x: labelX - labelWidth / 2, y: y - 21, width: labelWidth, height: 17 }));
        }
        svg.appendChild(el('text', { x: labelX, y: y - 8, 'text-anchor': 'middle' }, step.label));
        numberX = x1;
      }
      svg.appendChild(el('circle', { class: 'num-bg' + suffix, cx: numberX, cy: y, r: 10 }));
      svg.appendChild(el('text', { class: 'num', x: numberX, y: y + 4, 'text-anchor': 'middle' }, String(index + 1)));
    });

    document.getElementById(containerId).appendChild(svg);
  }

  /** 矢印の先端。どの図からも url(#ah) などで参照する */
  function addMarkers() {
    var holder = el('svg', { width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute' });
    var defs = el('defs', {});
    [['ah', 'head'], ['ah-c', 'head cand'], ['ah-b', 'head build']].forEach(function (pair) {
      var marker = el('marker', {
        id: pair[0], viewBox: '0 0 10 10', refX: 9, refY: 5,
        markerWidth: 8, markerHeight: 8, orient: 'auto-start-reverse',
      });
      marker.appendChild(el('path', { class: pair[1], d: 'M0,0 L10,5 L0,10 z' }));
      defs.appendChild(marker);
    });
    holder.appendChild(defs);
    document.body.insertBefore(holder, document.body.firstChild);
  }

  addMarkers();
  window.sequence = sequence;
})();
