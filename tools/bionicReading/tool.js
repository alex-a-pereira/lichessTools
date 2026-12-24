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

  }

  LiChessTools.Tools.BionicReading = BionicReadingTool;
})();
