import { gameService } from '../services/game.service.js'
import { route } from '../middlewares/validate.js'
import { schemas as dto } from '../dtos/game.dto.js'

export const gameController = {
  start: route({ body: dto.body.gameStart }, dto.response.gameStart, async (req, res) => {
    const { gameId, player, tasks, provisions, oracle, suggestion } = await gameService.start(
      req.body.oracle,
    )
    res.status(201).json({ gameId, player, tasks, provisions, oracle, suggestion })
  }),

  getState: route({ params: dto.params.gameId }, dto.response.gameStatus, async (req, res) => {
    const { gameId, player, tasks, provisions, reputation, oracle, suggestion, gameOver } =
      await gameService.getState(req.params.gameId)
    res.json({ gameId, player, tasks, provisions, reputation, oracle, suggestion, gameOver })
  }),

  getTasks: route({ params: dto.params.gameId }, dto.response.tasks, async (req, res) => {
    const game = await gameService.getTasks(req.params.gameId)
    res.json({ tasks: game.tasks })
  }),

  solve: route({ params: dto.params.solveTask }, dto.response.solveTask, async (req, res) => {
    const result = await gameService.solve(req.params.gameId, req.params.taskId)
    const { player, tasks, oracle, suggestion } = result.game
    res.json({
      success: result.success,
      message: result.message,
      player,
      tasks,
      oracle,
      suggestion,
    })
  }),

  getProvisions: route({ params: dto.params.gameId }, dto.response.provisions, async (req, res) => {
    const game = await gameService.getProvisions(req.params.gameId)
    res.json({ provisions: game.provisions })
  }),

  buy: route({ params: dto.params.buyProvision }, dto.response.buyProvision, async (req, res) => {
    const result = await gameService.buy(req.params.gameId, req.params.provisionId)
    const { player, tasks, oracle, suggestion } = result.game
    res.json({ success: result.success, player, tasks, oracle, suggestion })
  }),

  investigate: route({ params: dto.params.gameId }, dto.response.reputation, async (req, res) => {
    const { reputation, game } = await gameService.investigate(req.params.gameId)
    const { player, tasks, oracle, suggestion } = game
    res.json({ reputation, player, tasks, oracle, suggestion })
  }),
}
