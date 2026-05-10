var MASCOTS = ['/images/mascot1.gif', '/images/mascot2.gif', '/images/mascot3.gif']

function getRandomMascot() {
  return MASCOTS[Math.floor(Math.random() * MASCOTS.length)]
}

module.exports = { getRandomMascot: getRandomMascot }
