export interface GameState{
    roomId,
    players:[],
    started:false,

    whiteDeck:[],

    blackDeck:[],

    currentBlackCard:null,

    hands:{},

    round:1
}