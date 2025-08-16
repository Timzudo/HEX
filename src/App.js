import React, { Component } from 'react';
import { HexGrid, Layout, Hexagon, GridGenerator } from 'react-hexgrid';
import './App.css';

const key = (q, r, s) => `${q},${r},${s}`;
const CAPTURE_KEYS = new Set([
  key(-4, 0, 4),
  key(0, 0, 0),
  key(4, 0, -4),
]);

// 3-coloring function -> return PATTERN IDs
const triColor = (q, r) => {
  const idx = ((q - r) % 3 + 3) % 3;
  return ['tile-white', 'tile-light', 'tile-dark'][idx];
};

class App extends Component {
  state = {
    turn: 'RED',
    ap: { RED: 6, BLUE: 6 },
    hp: { RED: 20, BLUE: 20 },
    pieces: [
      // BLUE
      { team: 'BLUE', type: 'circle', q: -3, r: 3, s: 0, captured: false },
      { team: 'BLUE', type: 'circle', q: -2, r: 3, s: -1, captured: false },
      { team: 'BLUE', type: 'circle', q: -1, r: 3, s: -2, captured: false },
      { team: 'BLUE', type: 'circle', q: 0, r: 3, s: -3, captured: false },
      { team: 'BLUE', type: 'triangle', q: -3, r: 4, s: -1, captured: false },
      { team: 'BLUE', type: 'triangle', q: -2, r: 4, s: -2, captured: false },
      { team: 'BLUE', type: 'triangle', q: -1, r: 4, s: -3, captured: false },

      // RED
      { team: 'RED', type: 'circle', q: 0, r: -3, s: 3, captured: false },
      { team: 'RED', type: 'circle', q: 1, r: -3, s: 2, captured: false },
      { team: 'RED', type: 'circle', q: 2, r: -3, s: 1, captured: false },
      { team: 'RED', type: 'circle', q: 3, r: -3, s: 0, captured: false },
      { team: 'RED', type: 'triangle', q: 1, r: -4, s: 3, captured: false },
      { team: 'RED', type: 'triangle', q: 2, r: -4, s: 2, captured: false },
      { team: 'RED', type: 'triangle', q: 3, r: -4, s: 1, captured: false },
    ],
    selectedPiece: null, // currently selected piece
    validMoves: [], // hex keys where piece can move
  };

  renderPiece = (p, i) => {
    const color = p.team === 'RED' ? '#e53935' : '#1e88e5';
    const strokeColor = '#000'; // thin black border for all
    const strokeWidth = 0.5;

    if (p.type === 'circle') {
      return (
        <circle
          key={`piece-${i}`}
          cx={0}
          cy={0}
          r={3.2}
          fill={color}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          vectorEffect="non-scaling-stroke"
        />
      );
    }

    return (
      <polygon
        key={`piece-${i}`}
        points="0,-3.5 3.2,2.8 -3.2,2.8"
        fill={color}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        vectorEffect="non-scaling-stroke"
      />
    );
  };

  getHexFill = (hex) => {
    const hexKey = key(hex.q, hex.r, hex.s);
    if (this.state.validMoves.includes(hexKey)) return 'tile-yellow';
    if (hex.r === 4 || hex.r === -4) return 'tile-pink';
    if (CAPTURE_KEYS.has(hexKey)) return 'tile-pink';
    return triColor(hex.q, hex.r);
  };

  // simple example: valid moves = all adjacent empty hexes
  computeValidMoves = (piece) => {
    const directions = [
      [1, -1, 0], [1, 0, -1], [0, 1, -1],
      [-1, 1, 0], [-1, 0, 1], [0, -1, 1],
    ];

    const directions2 = [
      [2, -2, 0], [2, 0, -2], [0, 2, -2],
      [-2, 2, 0], [-2, 0, 2], [0, -2, 2],
    ];
    const { pieces } = this.state;
    const occupied = new Set(
      pieces
        .filter(p => p.team === piece.team) // only your own pieces
        .map(p => key(p.q, p.r, p.s))
    );
    
    const moves = [];

    directions.forEach(([dq, dr, ds]) => {
      const newKey = key(piece.q + dq, piece.r + dr, piece.s + ds);
      if (!occupied.has(newKey)) moves.push({ hex: newKey, cost: 1 });
    });

    directions2.forEach(([dq, dr, ds]) => {
      const newKey = key(piece.q + dq, piece.r + dr, piece.s + ds);
      if (!occupied.has(newKey)) moves.push({ hex: newKey, cost: 2 });
    });

    return moves;
  };

  computeValidMovesTriangle = (piece) => {
    const directions = [
      [-1, -1, 2], [1, -2, 1], [-1, 2, -1],
      [1, 1, -2], [-1, 2, -1], [1, -2, -1],
    ];

    const directions2 = [
      [1, -1, 0], [1, 0, -1], [0, 1, -1],
      [-1, 1, 0], [-1, 0, 1], [0, -1, 1],
    ];
    const { pieces } = this.state;
    const occupied = new Set(pieces.map((p) => key(p.q, p.r, p.s)));
    const moves = [];

    directions.forEach(([dq, dr, ds]) => {
      const newKey = key(piece.q + dq, piece.r + dr, piece.s + ds);
      if (!occupied.has(newKey)) moves.push({ hex: newKey, cost: 2 });
    });

    directions2.forEach(([dq, dr, ds]) => {
      const newKey = key(piece.q + dq, piece.r + dr, piece.s + ds);
      if (!occupied.has(newKey)) moves.push({ hex: newKey, cost: 3 });
    });

    return moves;
  };

  handleHexClick = (hex) => {
    const { selectedPiece, validMoves, pieces } = this.state;
    const hexKey = key(hex.q, hex.r, hex.s);

    if (selectedPiece && validMoves.includes(hexKey)) {
      // move piece
      const updatedPieces = pieces.map((p) =>
        p === selectedPiece
          ? { ...p, q: hex.q, r: hex.r, s: hex.s }
          : p
      );
      this.setState({ pieces: updatedPieces, selectedPiece: null, validMoves: [] });
    } else {
      // check if a piece exists on clicked hex
      const pieceOnHex = pieces.find((p) => key(p.q, p.r, p.s) === hexKey);
      if (pieceOnHex) {
        const moves = pieceOnHex.type === 'triangle'
          ? this.computeValidMovesTriangle(pieceOnHex)
          : this.computeValidMoves(pieceOnHex);
        this.setState({ selectedPiece: pieceOnHex, validMoves: moves.map(m => m.hex) });
      } else {
        this.setState({ selectedPiece: null, validMoves: [] });
      }
    }
  };

  render() {
    const hexes = GridGenerator.hexagon(4);

    return (
      <div className="App" style={{ padding: 12, fontFamily: 'system-ui, sans-serif' }}>
        <div style={{ display: 'flex', gap: 16, marginBottom: 8 }}>
          <div><strong>Turn:</strong> {this.state.turn}</div>
          <div style={{ color: '#e53935' }}>
            <strong>RED</strong> — HP: {this.state.hp.RED} | AP: {this.state.ap.RED}
          </div>
          <div style={{ color: '#1e88e5' }}>
            <strong>BLUE</strong> — HP: {this.state.hp.BLUE} | AP: {this.state.ap.BLUE}
          </div>
        </div>

        <HexGrid width={900} height={780}>
          <defs>
            <pattern id="tile-white" patternUnits="userSpaceOnUse" width="10" height="10">
              <rect width="10" height="10" fill="#ffffff" />
            </pattern>
            <pattern id="tile-light" patternUnits="userSpaceOnUse" width="10" height="10">
              <rect width="10" height="10" fill="#b0b0b0" />
            </pattern>
            <pattern id="tile-dark" patternUnits="userSpaceOnUse" width="10" height="10">
              <rect width="10" height="10" fill="#707070" />
            </pattern>
            <pattern id="tile-pink" patternUnits="userSpaceOnUse" width="10" height="10">
              <rect width="10" height="10" fill="#ffcade" />
            </pattern>
            <pattern id="tile-yellow" patternUnits="userSpaceOnUse" width="10" height="10">
              <rect width="10" height="10" fill="#fff176" />
            </pattern>
          </defs>

          <Layout size={{ x: 5.5, y: 5.5 }} flat={false} spacing={1.05}>
            {hexes.map((hex, i) => {
              const fill = this.getHexFill(hex);
              const piecesOnHex = this.state.pieces.filter(
                (p) => p.q === hex.q && p.r === hex.r && p.s === hex.s
              );

              return (
                <Hexagon
                  key={i}
                  q={hex.q}
                  r={hex.r}
                  s={hex.s}
                  fill={fill}
                  stroke="#999"
                  onClick={() => this.handleHexClick(hex)}
                >
                  {piecesOnHex.map(this.renderPiece)}
                </Hexagon>
              );
            })}
          </Layout>
        </HexGrid>
      </div>
    );
  }
}

export default App;


