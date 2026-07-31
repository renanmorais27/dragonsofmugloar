# API Contracts

## External API Contract

The external API which feeds the game has the following routes, with the parameters required and data returned also listed

| Method | Route                                    | Description               |
| ------ | ---------------------------------------- | ------------------------- |
| POST   | `/api/v2/game/start`                     | Start a new game          |
| POST   | `/api/v2/:gameId/investigate/reputation` | Investigate reputation    |
| GET    | `/api/v2/:gameId/messages`               | Get tasks (messages)      |
| POST   | `/api/v2/:gameId/solve/:adId`            | Solve a task              |
| GET    | `/api/v2/:gameId/shop`                   | Get shop listing          |
| POST   | `/api/v2/:gameId/shop/buy/:itemId`       | Buy an item from the shop |

### Game | Start a new game

POST <https://dragonsofmugloar.com/api/v2/game/start>

#### Success 200

| Field     | Type   | Description                             |
| --------- | ------ | --------------------------------------- |
| gameId    | String | Unique game ID for the new game started |
| lives     | Number | How many lives player starts with       |
| gold      | Number | Gold player starts with                 |
| level     | Number | The initial dragon level                |
| score     | Number | The initial game score                  |
| highScore | Number | The current highest score               |
| turn      | Number | The turn number                         |

##### Example

```json
{
  "gameId": "CPWG4ja2",
  "lives": 3,
  "gold": 0,
  "level": 0,
  "score": 0,
  "highScore": 0,
  "turn": 0
}
```

### Investigation | Run an investigation about your reputation

POST <https://dragonsofmugloar.com/api/v2/:gameId/investigate/reputation>

#### Parameter

| Field  | Type   | Description    |
| ------ | ------ | -------------- |
| gameId | String | Unique game ID |

#### Success 200

| Field      | Type   | Description                     |
| ---------- | ------ | ------------------------------- |
| people     | Number | Your reputation with people     |
| state      | Number | Your reputation with state      |
| underworld | Number | Your reputation with underworld |

##### Example

```json
{
  "people": 0,
  "state": 0,
  "underworld": 0
}
```

### Message | Get all messages (tasks) from messageboard

GET <https://dragonsofmugloar.com/api/v2/:gameId/messages>

#### Parameter

| Field  | Type   | Description    |
| ------ | ------ | -------------- |
| gameId | String | Unique game ID |

#### Success 200

| Field         | Type     | Description                                                                     |
| ------------- | -------- | ------------------------------------------------------------------------------- |
| messages      | Object[] | List of messages                                                                |
| - adId        | String   | The unique ID of the message                                                    |
| - message     | String   | Free text description of the message                                            |
| - reward      | Number   | Reward in gold which is granted for successfully solving the game               |
| - expiresIn   | Number   | The amount in turns in which the message will become unavailable for solving    |
| - encrypted   | Number   | If the message is encrypted, null when it's not, 1 when Base64 and 2 when Rot13 |
| - probability | String   | Free text representing the difficulty of the task                               |

##### Example

Only one item is being shown (nine ommited), there are 10 in practice.

```json
[
  {
    "adId": "uc9Wz8TW",
    "message": "Help Ciriaco Fish to reach an agreement with Sìoltach Varnham on the matters of disputed turnips",
    "reward": 7,
    "expiresIn": 6,
    "encrypted": null,
    "probability": "Walk in the park"
  }
]
```

### Message | Try to solve one of the message

POST <https://dragonsofmugloar.com/api/v2/:gameId/solve/:adId>

#### Parameter

| Field  | Type   | Description            |
| ------ | ------ | ---------------------- |
| gameId | String | Unique game ID         |
| adId   | String | Unique message (ad) ID |

#### Success 200

| Field     | Type    | Description                                             |
| --------- | ------- | ------------------------------------------------------- |
| success   | Boolean | Whether the attempt to solve the message was successful |
| lives     | Number  | Amount of lives left after the attempt                  |
| gold      | Number  | Amount of gold after the attempt                        |
| score     | Number  | Score after the attempt                                 |
| highScore | Number  | The current highest score                               |
| turn      | Number  | Current turn number                                     |
| message   | String  | Text explanation of what happened on the last turn      |

##### Example

```json
{
  "success": true,
  "lives": 2,
  "gold": 73,
  "score": 73,
  "highScore": 0,
  "turn": 4,
  "message": "You successfully solved the mission!"
}
```

### Shop | Get the listing of items available in shop

GET <https://dragonsofmugloar.com/api/v2/:gameId/shop>

#### Parameter

| Field  | Type   | Description    |
| ------ | ------ | -------------- |
| gameId | String | Unique game ID |

#### Success 200

| Field  | Type     | Description            |
| ------ | -------- | ---------------------- |
| items  | Object[] | List of items          |
| - id   | String   | Item unique identifier |
| - name | String   | Item name              |
| - cost | Number   | Item cost in gold      |

##### Example

Only one item is being shown (ten ommited), there are 11 in practice.

```json
[
  {
    "id": "hpot",
    "name": "Healing potion",
    "cost": 50
  }
]
```

### Shop | Purchase an item

POST <https://dragonsofmugloar.com/api/v2/:gameId/shop/buy/:itemId>

#### Parameter

| Field  | Type   | Description                          |
| ------ | ------ | ------------------------------------ |
| gameId | String | Unique game ID                       |
| itemId | String | Unique item ID from the shop listing |

#### Success 200

| Field           | Type    | Description                                                                |
| --------------- | ------- | -------------------------------------------------------------------------- |
| shoppingSuccess | Boolean | Whether or not the purchase was successful                                 |
| gold            | Number  | Amount of gold left after the transaction                                  |
| lives           | Number  | Amount of lives left after the transaction                                 |
| level           | Number  | Dragon level after transaction                                             |
| turn            | Number  | Current turn. Note the turn increases even if the purchase is unsuccessful |

##### Example

```json
{
  "shoppingSuccess": true,
  "gold": 19,
  "lives": 4,
  "level": 0,
  "turn": 3
}
```

## Task difficulty scale

The `probability` field of a message is a free-text label that maps to an ordered difficulty scale, from easiest (1) to hardest (11):

| Order | Probability        |
| ----- | ------------------ |
| 1     | Sure thing         |
| 2     | Piece of cake      |
| 3     | Walk in the park   |
| 4     | Quite likely       |
| 5     | Hmmm....           |
| 6     | Gamble             |
| 7     | Risky              |
| 8     | Playing with fire  |
| 9     | Rather detrimental |
| 10    | Suicide mission    |
| 11    | Impossible         |

## Encrypted messages

Messages can have an `encrypted` field: `null` when plain, `1` when the text is Base64-encoded, `2` when it is ROT13-encoded. The message board returns the fields encoded accordingly, so they must be decoded before reading the description, probability and ad id.
