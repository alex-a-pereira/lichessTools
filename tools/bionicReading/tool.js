(() => {
  class BionicReadingTool extends LiChessTools.Tools.ToolBase {

    preferences = [
      {
        name: 'bionicReading',
        category: 'study',
        type: 'single',
        possibleValues: [false, true],
        defaultValue: false
      },
      {
        name: 'bionicReadingStrength',
        category: 'study',
        type: 'single',
        possibleValues: ['20', '40', '60', '80'],
        defaultValue: '40'
      },
      {
        name: 'bionicReadingStyle',
        category: 'study',
        type: 'single',
        possibleValues: ['bold', 'underline', 'both'],
        defaultValue: 'bold'
      }
    ];

    intl = {
      'en-US': {
        'options.study': 'Study',
        'options.bionicReading': 'Bionic reading for study comments',
        'options.bionicReadingStrength': 'Bionic reading strength',
        'bionicReadingStrength.20': '20%',
        'bionicReadingStrength.40': '40%',
        'bionicReadingStrength.60': '60%',
        'bionicReadingStrength.80': '80%',
        'options.bionicReadingStyle': 'Bionic reading style',
        'bionicReadingStyle.bold': 'Bold',
        'bionicReadingStyle.underline': 'Underline',
        'bionicReadingStyle.both': 'Bold and underline'
      },
      'ro-RO': {
        'options.study': 'Studiu',
        'options.bionicReading': 'Citire bionică pentru comentariile din studii',
        'options.bionicReadingStrength': 'Intensitatea citirii bionice',
        'bionicReadingStrength.20': '20%',
        'bionicReadingStrength.40': '40%',
        'bionicReadingStrength.60': '60%',
        'bionicReadingStrength.80': '80%',
        'options.bionicReadingStyle': 'Stilul citirii bionice',
        'bionicReadingStyle.bold': 'Aldin',
        'bionicReadingStyle.underline': 'Subliniat',
        'bionicReadingStyle.both': 'Aldin și subliniat'
      }
    };

    commentSelector = '.analyse__moves comment > span:not(.by), .gamebook .comment > .content, .study__comment > .text';
    panelSelector = '.analyse__tools, .gamebook, .analyse__underboard';
    sectionSelector = '.analyse__moves, .comment, .study__comments';
    wrapperClass = 'lichessTools-bionicReading';
    excludedSelector = '.' + this.wrapperClass
      + ', a, button, code, pre, move, san, piece, svg, textarea, input, select, [contenteditable], .lichessTools-score';

    *getPrefixes(text, strength) {
      // Let the tools that interpret study directives process the original text node.
      if (/(?:cls|bkm):\S/i.test(text) || !/\p{L}/u.test(text)) return;
      this.wordSegmenter ??= new Intl.Segmenter(undefined, { granularity: 'word' });
      this.graphemeSegmenter ??= new Intl.Segmenter(undefined, { granularity: 'grapheme' });
      // Start at a token boundary so long words aren't rescanned as possible URLs or FENs.
      const protectedText = /(?<![\p{L}\p{N}_.-])(?:(?:[a-z][a-z\d+.-]*:\/\/|mailto:|www\.)\S+|(?:[\p{L}\p{N}-]+\.)+\p{L}{2,}(?:\/\S*)?|(?:[prnbqk1-8~]{1,16}\/){7}[prnbqk1-8~]{1,16}(?:\[[prnbqk]*\])?(?:\s+[wb]\s+(?:[a-hkq]+|-))?|prc:\s*\d+(?:\.\d+)?)|[@#][\w-]+/giu;
      let offset = 0;
      for (const match of text.matchAll(protectedText)) {
        yield* this.getWordPrefixes(text.slice(offset, match.index), offset, strength);
        offset = match.index + match[0].length;
      }
      yield* this.getWordPrefixes(text.slice(offset), offset, strength);
    }

    *getWordPrefixes(text, offset, strength) {
      for (const { segment, index, isWordLike } of this.wordSegmenter.segment(text)) {
        if (!isWordLike || !/^[\p{L}\p{M}’']+$/u.test(segment)) continue;
        const letters = Array.from(this.graphemeSegmenter.segment(segment))
          .filter(({ segment }) => /\p{L}/u.test(segment));
        if (letters.length < 2) continue;
        const count = Math.min(letters.length - 1, Math.max(1, Math.round(letters.length * strength / 100)));
        const lastLetter = letters[count - 1];
        yield [offset + index, offset + index + lastLetter.index + lastLetter.segment.length];
      }
    }

    emphasize(node) {
      const { Node, NodeFilter } = this.lichessTools.global;
      const document = node.ownerDocument;
      const textNodes = [];
      if (node.nodeType === Node.TEXT_NODE) {
        textNodes.push(node);
      } else {
        const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
          acceptNode: child => {
            if (child.nodeType === Node.TEXT_NODE) return NodeFilter.FILTER_ACCEPT;
            return child.matches(this.excludedSelector) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP;
          }
        });
        while (walker.nextNode()) textNodes.push(walker.currentNode);
      }
      for (const textNode of textNodes) {
        const text = textNode.data;
        const prefixes = this.getPrefixes(text, this.strength);
        let wrapper;
        let offset = 0;
        for (const [start, end] of prefixes) {
          wrapper ??= document.createElement('span');
          if (start > offset) wrapper.append(text.slice(offset, start));
          const prefix = document.createElement('span');
          prefix.textContent = text.slice(start, end);
          wrapper.append(prefix);
          offset = end;
        }
        if (!wrapper) continue;
        if (offset < text.length) wrapper.append(text.slice(offset));
        wrapper.className = this.wrapperClass;
        wrapper.dataset.style = this.style;
        textNode.replaceWith(wrapper);
      }
    }

    processNode(node) {
      const { Node } = this.lichessTools.global;
      const element = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
      if (!element || !this.main?.contains(element) || element.closest(this.excludedSelector)) return;
      if (element.closest(this.commentSelector)) {
        this.emphasize(node);
      } else if (node === element) {
        for (const comment of element.querySelectorAll(this.commentSelector)) {
          if (!comment.closest(this.excludedSelector)) this.emphasize(comment);
        }
      }
    }

    observePanels() {
      this.observer.disconnect();
      this.main = this.container.querySelector(':scope > main.analyse');
      this.layoutRoots = new Set([this.container]);
      if (this.main) {
        this.layoutRoots.add(this.main);
        for (const panel of this.main.children) {
          if (!panel.matches(this.panelSelector)) continue;
          this.layoutRoots.add(panel);
          for (const section of panel.children) {
            if (section.matches(this.sectionSelector)) {
              this.observer.observe(section, { subtree: true, childList: true, characterData: true });
            }
          }
        }
      }
      // Watch immediate children for replacement without observing board or engine subtrees.
      for (const root of this.layoutRoots) this.observer.observe(root, { childList: true });
    }

    handleChanges = (records) => {
      const nodes = new Set();
      let panelsChanged = false;
      for (const record of records) {
        if (this.layoutRoots.has(record.target)) {
          const selector = record.target === this.container ? 'main.analyse'
            : record.target === this.main ? this.panelSelector : this.sectionSelector;
          for (const node of record.addedNodes) {
            if (!node.matches?.(selector)) continue;
            panelsChanged = true;
            nodes.add(node);
          }
          panelsChanged ||= Array.from(record.removedNodes).some(node => node.matches?.(selector));
        } else if (record.type === 'characterData') {
          nodes.add(record.target);
        } else {
          for (const node of record.addedNodes) nodes.add(node);
        }
      }
      if (panelsChanged) this.observePanels();
      for (const node of nodes) this.processNode(node);
    };

    async start() {
      const lt = this.lichessTools;
      const document = lt.global.document;
      this.observer?.disconnect();
      this.observer = null;
      const value = lt.currentOptions.getValue('bionicReading');
      const strength = lt.currentOptions.getValue('bionicReadingStrength');
      const style = lt.currentOptions.getValue('bionicReadingStyle');
      this.logOption('Bionic reading for study comments', value);
      if (this.container) {
        for (const wrapper of this.container.querySelectorAll('.' + this.wrapperClass)) {
          wrapper.replaceWith(document.createTextNode(wrapper.textContent));
        }
      }
      this.container = null;
      this.main = null;
      this.layoutRoots = null;

      if (!value || !lt.lichess?.analysis?.study) return;
      this.strength = this.preferences[1].possibleValues.includes(strength) ? Number(strength) : 40;
      this.style = this.preferences[2].possibleValues.includes(style) ? style : 'bold';
      this.container = document.querySelector('main.analyse')?.parentElement;
      if (!this.container) return;
      this.observer = new lt.global.MutationObserver(this.handleChanges);
      this.observePanels();
      if (this.main) this.processNode(this.main);
    }

  }

  LiChessTools.Tools.BionicReading = BionicReadingTool;
})();
