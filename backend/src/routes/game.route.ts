import { Router } from 'express'
import { gameController } from '../controllers/game.controller.js'
import { schemas } from '../dtos/game.dto.js'

const router = Router()

router.post('/', gameController.start)
router.get('/:gameId', gameController.getState)
router.get('/:gameId/tasks', gameController.getTasks)
router.post('/:gameId/tasks/:taskId/solve', gameController.solve)
router.get('/:gameId/provisions', gameController.getProvisions)
router.post('/:gameId/provisions/:provisionId/buy', gameController.buy)
router.post('/:gameId/reputation', gameController.investigate)

export { router as gameRouter }

export const gamePaths = {
  '/api/game': {
    post: {
      operationId: 'startGame',
      summary: 'Start a new game',
      requestBody: { content: { 'application/json': { schema: schemas.body.gameStart } } },
      responses: {
        '201': {
          description: 'Game started',
          content: {
            'application/json': { schema: schemas.response.gameStart },
          },
        },
      },
    },
  },
  '/api/game/{gameId}': {
    get: {
      operationId: 'getGameStatus',
      summary: 'Get game status',
      requestParams: { path: schemas.params.gameId },
      responses: {
        '200': {
          description: 'Game status',
          content: {
            'application/json': { schema: schemas.response.gameStatus },
          },
        },
      },
    },
  },
  '/api/game/{gameId}/tasks': {
    get: {
      operationId: 'getGameTasks',
      summary: 'Get active tasks',
      requestParams: { path: schemas.params.gameId },
      responses: {
        '200': {
          description: 'List of tasks',
          content: {
            'application/json': { schema: schemas.response.tasks },
          },
        },
      },
    },
  },
  '/api/game/{gameId}/tasks/{taskId}/solve': {
    post: {
      operationId: 'solveTask',
      summary: 'Solve a task',
      requestParams: { path: schemas.params.solveTask },
      responses: {
        '200': {
          description: 'Task solved',
          content: {
            'application/json': { schema: schemas.response.solveTask },
          },
        },
      },
    },
  },
  '/api/game/{gameId}/provisions': {
    get: {
      operationId: 'getProvisions',
      summary: 'Get available provisions',
      requestParams: { path: schemas.params.gameId },
      responses: {
        '200': {
          description: 'List of provisions',
          content: {
            'application/json': { schema: schemas.response.provisions },
          },
        },
      },
    },
  },
  '/api/game/{gameId}/provisions/{provisionId}/buy': {
    post: {
      operationId: 'buyProvision',
      summary: 'Buy a provision',
      requestParams: { path: schemas.params.buyProvision },
      responses: {
        '200': {
          description: 'Provision purchased',
          content: {
            'application/json': { schema: schemas.response.buyProvision },
          },
        },
      },
    },
  },
  '/api/game/{gameId}/reputation': {
    post: {
      operationId: 'investigateReputation',
      summary: 'Investigate reputation',
      requestParams: { path: schemas.params.gameId },
      responses: {
        '200': {
          description: 'Reputation info',
          content: {
            'application/json': { schema: schemas.response.reputation },
          },
        },
      },
    },
  },
}
