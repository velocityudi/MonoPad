import SwiftUI

struct GamesHostView: View {
    @Environment(AppStore.self) private var store
    let gameId: String

    var body: some View {
        let pal = store.activePalette
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                Text(gameId.uppercased()).font(.lcd(22, bold: true))
                Spacer()
                Button("← Home") { store.route = .home; RetroAudio.click() }
                    .font(.lcd(12, bold: true))
                    .padding(.horizontal, 10).padding(.vertical, 6)
                    .border(pal.fg, width: 2)
            }
            .padding(.bottom, 6)
            .overlay(alignment: .bottom) { Rectangle().fill(pal.fg).frame(height: 2) }

            ScrollView {
                Group {
                    switch gameId {
                    case "snake": SnakeGameView()
                    case "bricks": BricksGameView()
                    case "pairs": PairsGameView()
                    case "mines": MinesGameView()
                    case "raiders": RaidersGameView()
                    case "solitaire": SolitaireGameView()
                    case "chess": ChessGameView()
                    case "checkers": CheckersGameView()
                    case "sudoku": SudokuGameView()
                    case "stack": StackGameView()
                    default: Text("Unknown game")
                    }
                }
                .frame(maxWidth: .infinity)
            }
        }
        .padding(18)
    }
}

// 1. SNAKE
struct SnakeGameView: View {
    @Environment(AppStore.self) private var store
    @State private var snake: [(Int, Int)] = [(8,8),(7,8),(6,8)]
    @State private var dir = (1, 0)
    @State private var food = (12, 8)
    @State private var score = 0
    @State private var wrap = true
    @State private var alive = true
    private let gridN = 16
    private let timer = Timer.publish(every: 0.15, on: .main, in: .common).autoconnect()

    var body: some View {
        let pal = store.activePalette
        VStack(spacing: 12) {
            HStack(spacing: 14) {
                Text("SCORE: \(score)").font(.lcd(15, bold: true))
                Text("BEST: \(store.highScores["snake"] ?? 0)").font(.lcd(15, bold: true))
                Toggle("Wrap", isOn: $wrap).fixedSize()
                Button("Restart") { restart() }.padding(6).border(pal.fg, width: 2)
            }
            Canvas { ctx, size in
                let cell = size.width / CGFloat(gridN)
                ctx.fill(Path(CGRect(origin: .zero, size: size)), with: .color(pal.bg))
                for s in snake {
                    ctx.fill(Path(CGRect(x: CGFloat(s.0)*cell+1, y: CGFloat(s.1)*cell+1, width: cell-2, height: cell-2)), with: .color(pal.fg))
                }
                ctx.fill(Path(CGRect(x: CGFloat(food.0)*cell+4, y: CGFloat(food.1)*cell+4, width: cell-8, height: cell-8)), with: .color(pal.fg))
            }
            .frame(width: 288, height: 288)
            .border(pal.fg, width: 3)
            .overlay {
                if !alive {
                    Text("GAME OVER").font(.lcd(20, bold: true)).padding(10).background(pal.bg).border(pal.fg, width: 2)
                }
            }
            VStack(spacing: 6) {
                padBtn(pal, "▲") { if dir.1 == 0 { dir = (0, -1) } }
                HStack(spacing: 6) {
                    padBtn(pal, "◀") { if dir.0 == 0 { dir = (-1, 0) } }
                    padBtn(pal, "▼") { if dir.1 == 0 { dir = (0, 1) } }
                    padBtn(pal, "▶") { if dir.0 == 0 { dir = (1, 0) } }
                }
            }
        }
        .onReceive(timer) { _ in
            guard alive else { return }
            var nx = snake[0].0 + dir.0, ny = snake[0].1 + dir.1
            if wrap { nx = (nx + gridN) % gridN; ny = (ny + gridN) % gridN }
            else if nx < 0 || nx >= gridN || ny < 0 || ny >= gridN { alive = false; RetroAudio.err(); return }
            if snake.contains(where: { $0.0 == nx && $0.1 == ny }) { alive = false; RetroAudio.err(); return }
            snake.insert((nx, ny), at: 0)
            if nx == food.0 && ny == food.1 {
                score += 10; RetroAudio.ok()
                if score > (store.highScores["snake"] ?? 0) { store.highScores["snake"] = score }
                food = (Int.random(in: 0..<gridN), Int.random(in: 0..<gridN))
            } else { snake.removeLast() }
        }
    }

    private func padBtn(_ pal: ThemeColors, _ title: String, action: @escaping () -> Void) -> some View {
        Button(title, action: action).font(.lcd(18, bold: true)).frame(width: 60, height: 46).background(pal.surface).border(pal.fg, width: 2)
    }

    private func restart() {
        snake = [(8,8),(7,8),(6,8)]; dir = (1,0); score = 0; alive = true
        food = (Int.random(in: 0..<gridN), Int.random(in: 0..<gridN))
    }
}

// 2. BRICKS (10 walls)
struct BricksGameView: View {
    struct Brick: Identifiable { let id = UUID(); var x: CGFloat; var y: CGFloat; var w: CGFloat; var h: CGFloat; var hp: Int }
    @Environment(AppStore.self) private var store
    @State private var wall = 1
    @State private var score = 0
    @State private var lives = 3
    @State private var px: CGFloat = 128
    @State private var bx: CGFloat = 160
    @State private var by: CGFloat = 220
    @State private var vx: CGFloat = 2.8
    @State private var vy: CGFloat = -3.1
    @State private var bricks: [Brick] = []
    @State private var alive = true
    private let W: CGFloat = 320, H: CGFloat = 340, pw: CGFloat = 68
    private let tick = Timer.publish(every: 0.02, on: .main, in: .common).autoconnect()

    var body: some View {
        let pal = store.activePalette
        VStack(spacing: 12) {
            HStack(spacing: 12) {
                Text("WALL \(wall)/10").font(.lcd(14, bold: true))
                Text("SCORE \(score)").font(.lcd(14, bold: true))
                Text("LIVES \(lives)").font(.lcd(14, bold: true))
                Button("Restart") { wall = 1; score = 0; lives = 3; alive = true; makeWall() }.padding(6).border(pal.fg, width: 2)
            }
            Canvas { ctx, size in
                ctx.fill(Path(CGRect(origin: .zero, size: size)), with: .color(pal.bg))
                for b in bricks where b.hp > 0 {
                    ctx.fill(Path(CGRect(x: b.x, y: b.y, width: b.w, height: b.h)), with: .color(pal.fg.opacity(b.hp == 2 ? 1 : 0.7)))
                }
                ctx.fill(Path(CGRect(x: px, y: H - 24, width: pw, height: 10)), with: .color(pal.fg))
                ctx.fill(Path(CGRect(x: bx - 4, y: by - 4, width: 8, height: 8)), with: .color(pal.fg))
            }
            .frame(width: W, height: H)
            .border(pal.fg, width: 3)
            .gesture(DragGesture(minimumDistance: 0).onChanged { g in
                px = max(0, min(W - pw, g.location.x - pw / 2))
            })
            HStack(spacing: 12) {
                Button("◀ Left") { px = max(0, px - 28) }.padding(10).border(pal.fg, width: 2)
                Button("Right ▶") { px = min(W - pw, px + 28) }.padding(10).border(pal.fg, width: 2)
            }
        }
        .onAppear { if bricks.isEmpty { makeWall() } }
        .onReceive(tick) { _ in
            guard alive else { return }
            bx += vx; by += vy
            if bx < 5 || bx > W - 5 { vx *= -1 }
            if by < 5 { vy *= -1 }
            if by >= H - 28 && by <= H - 16 && bx >= px && bx <= px + pw && vy > 0 {
                vy = -abs(vy)
                vx = ((bx - (px + pw/2)) / (pw/2)) * 3.8
            }
            if let i = bricks.firstIndex(where: { $0.hp > 0 && bx > $0.x && bx < $0.x + $0.w && by > $0.y && by < $0.y + $0.h }) {
                bricks[i].hp -= 1; vy *= -1; score += 10; RetroAudio.key()
                if score > (store.highScores["bricks"] ?? 0) { store.highScores["bricks"] = score }
            }
            if bricks.allSatisfy({ $0.hp <= 0 }) {
                if wall < 10 { wall += 1; makeWall(); RetroAudio.chime() }
                else { alive = false }
            }
            if by > H {
                lives -= 1; RetroAudio.err()
                if lives <= 0 { alive = false }
                else { bx = W/2; by = H - 70; vy = -abs(vy) }
            }
        }
    }

    private func makeWall() {
        var list: [Brick] = []
        let rows = min(6, 2 + wall / 2)
        for r in 0..<rows {
            for c in 0..<8 {
                list.append(.init(x: CGFloat(c)*38 + 10, y: CGFloat(r)*16 + 34, w: 34, h: 12, hp: (wall > 3 && (r + wall) % 3 == 0) ? 2 : 1))
            }
        }
        bricks = list; bx = W/2; by = H - 70; vx = 2.6 + CGFloat(wall)*0.15; vy = -(2.8 + CGFloat(wall)*0.15)
    }
}

// 3. PAIRS (20 cards, 10 pixel icon pairs)
struct PairsGameView: View {
    @Environment(AppStore.self) private var store
    @State private var deck: [String] = []
    @State private var flipped: [Int] = []
    @State private var matched: Set<Int> = []
    @State private var moves = 0
    @State private var locked = false

    var body: some View {
        let pal = store.activePalette
        VStack(spacing: 12) {
            HStack(spacing: 16) {
                Text("PAIRS: \(matched.count / 2)/10").font(.lcd(14, bold: true))
                Text("MOVES: \(moves)").font(.lcd(14, bold: true))
                Button("Shuffle") { reset() }.padding(6).border(pal.fg, width: 2)
            }
            LazyVGrid(columns: Array(repeating: GridItem(.fixed(66), spacing: 8), count: 5), spacing: 8) {
                ForEach(deck.indices, id: \.self) { i in
                    let up = flipped.contains(i) || matched.contains(i)
                    Button { tap(i) } label: {
                        ZStack {
                            if up {
                                PixelIconView(name: deck[i], color: pal.fg, colorMode: pal.colorIcons).frame(width: 28, height: 28)
                            } else {
                                Text("?").font(.lcd(20, bold: true))
                            }
                        }
                        .frame(width: 66, height: 66)
                        .background(up ? pal.surface : pal.fg)
                        .foregroundStyle(up ? pal.fg : pal.bg)
                        .border(pal.fg, width: 2)
                    }
                }
            }
        }
        .onAppear { if deck.isEmpty { reset() } }
    }

    private func reset() {
        let names = ["sun","cloud","star","heart","snake","ship","mail","clock","radio","chess"]
        deck = (names + names).shuffled()
        flipped = []; matched = []; moves = 0; locked = false
    }

    private func tap(_ i: Int) {
        guard !locked, !flipped.contains(i), !matched.contains(i) else { return }
        RetroAudio.click(); flipped.append(i)
        if flipped.count == 2 {
            moves += 1; locked = true
            let a = flipped[0], b = flipped[1]
            if deck[a] == deck[b] {
                matched.insert(a); matched.insert(b); flipped = []; locked = false; RetroAudio.ok()
            } else {
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) { flipped = []; locked = false }
            }
        }
    }
}

// 4. MINES (8x8)
struct MinesGameView: View {
    struct Cell { var mine = false; var open = false; var flag = false; var adj = 0 }
    @Environment(AppStore.self) private var store
    @State private var board: [Cell] = []
    @State private var flagMode = false
    @State private var status = "PLAY"
    private let N = 8, MINES = 10

    var body: some View {
        let pal = store.activePalette
        VStack(spacing: 12) {
            HStack(spacing: 12) {
                Text("MINES: \(MINES - board.filter(\.flag).count)").font(.lcd(14, bold: true))
                Text(status).font(.lcd(14, bold: true))
                Button(flagMode ? "Flag: ON" : "Flag: OFF") { flagMode.toggle() }
                    .padding(6).background(flagMode ? pal.fg : pal.bg).foregroundStyle(flagMode ? pal.bg : pal.fg).border(pal.fg, width: 2)
                Button("New") { reset() }.padding(6).border(pal.fg, width: 2)
            }
            LazyVGrid(columns: Array(repeating: GridItem(.fixed(40), spacing: 2), count: N), spacing: 2) {
                ForEach(board.indices, id: \.self) { i in
                    let c = board[i]
                    Button { tap(i) } label: {
                        Text(c.open ? (c.mine ? "×" : (c.adj == 0 ? "" : "\(c.adj)")) : (c.flag ? "⚑" : "·"))
                            .font(.lcd(16, bold: true))
                            .frame(width: 40, height: 40)
                            .background(c.open ? pal.bg : pal.surface)
                            .border(pal.border, width: 1)
                    }
                }
            }.border(pal.fg, width: 3)
        }
        .onAppear { if board.isEmpty { reset() } }
    }

    private func reset() {
        var b = Array(repeating: Cell(), count: N*N)
        var placed = 0
        while placed < MINES {
            let idx = Int.random(in: 0..<(N*N))
            if !b[idx].mine { b[idx].mine = true; placed += 1 }
        }
        for i in 0..<(N*N) {
            let x = i % N, y = i / N
            var cnt = 0
            for dy in -1...1 {
                for dx in -1...1 {
                    let nx = x + dx, ny = y + dy
                    if nx >= 0 && nx < N && ny >= 0 && ny < N && b[ny*N + nx].mine { cnt += 1 }
                }
            }
            b[i].adj = cnt
        }
        board = b; status = "PLAY"
    }

    private func tap(_ i: Int) {
        guard status == "PLAY" else { return }
        if flagMode { if !board[i].open { board[i].flag.toggle(); RetroAudio.click() }; return }
        reveal(i)
    }

    private func reveal(_ i: Int) {
        guard i >= 0 && i < board.count, !board[i].open, !board[i].flag else { return }
        board[i].open = true
        if board[i].mine {
            status = "BOOM"; RetroAudio.err()
            for idx in board.indices where board[idx].mine { board[idx].open = true }
            return
        }
        if board[i].adj == 0 {
            let x = i % N, y = i / N
            for dy in -1...1 {
                for dx in -1...1 {
                    let nx = x + dx, ny = y + dy
                    if nx >= 0 && nx < N && ny >= 0 && ny < N { reveal(ny*N + nx) }
                }
            }
        }
        if board.allSatisfy({ $0.mine || $0.open }) { status = "CLEAR!"; RetroAudio.chime() }
    }
}

// 5. RAIDERS (10 waves, 3 lives)
struct RaidersGameView: View {
    @Environment(AppStore.self) private var store
    @State private var shipX: CGFloat = 160
    @State private var wave = 1
    @State private var lives = 3
    @State private var score = 0
    @State private var dir: CGFloat = 1
    @State private var bullets: [CGPoint] = []
    @State private var raiders: [CGPoint] = []
    @State private var alive = true
    @State private var frameN = 0
    private let W: CGFloat = 320, H: CGFloat = 340
    private let tick = Timer.publish(every: 0.03, on: .main, in: .common).autoconnect()

    var body: some View {
        let pal = store.activePalette
        VStack(spacing: 12) {
            HStack(spacing: 12) {
                Text("WAVE \(wave)/10").font(.lcd(14, bold: true))
                Text("SCORE \(score)").font(.lcd(14, bold: true))
                Text("LIVES \(lives)").font(.lcd(14, bold: true))
                Button("Restart") { wave = 1; lives = 3; score = 0; alive = true; spawnWave() }.padding(6).border(pal.fg, width: 2)
            }
            Canvas { ctx, size in
                ctx.fill(Path(CGRect(origin: .zero, size: size)), with: .color(pal.bg))
                for r in raiders {
                    ctx.fill(Path(CGRect(x: r.x - 9, y: r.y - 6, width: 18, height: 10)), with: .color(pal.fg))
                }
                ctx.fill(Path(CGRect(x: shipX - 12, y: H - 22, width: 24, height: 8)), with: .color(pal.fg))
                ctx.fill(Path(CGRect(x: shipX - 4, y: H - 30, width: 8, height: 8)), with: .color(pal.fg))
                for b in bullets {
                    ctx.fill(Path(CGRect(x: b.x - 2, y: b.y - 5, width: 4, height: 10)), with: .color(pal.fg))
                }
            }.frame(width: W, height: H).border(pal.fg, width: 3)
            HStack(spacing: 12) {
                Button("◀") { shipX = max(16, shipX - 24) }.font(.lcd(18, bold: true)).padding(10).border(pal.fg, width: 2)
                Button("FIRE") { if bullets.count < 3 && alive { bullets.append(CGPoint(x: shipX, y: H - 34)); RetroAudio.key() } }
                    .font(.lcd(16, bold: true)).padding(.horizontal, 22).padding(.vertical, 10).background(pal.fg).foregroundStyle(pal.bg)
                Button("▶") { shipX = min(W - 16, shipX + 24) }.font(.lcd(18, bold: true)).padding(10).border(pal.fg, width: 2)
            }
        }
        .onAppear { if raiders.isEmpty { spawnWave() } }
        .onReceive(tick) { _ in
            guard alive else { return }
            frameN += 1
            bullets = bullets.map { CGPoint(x: $0.x, y: $0.y - 7) }.filter { $0.y > 0 }
            if frameN % max(4, 16 - wave) == 0 {
                let edge = raiders.contains { ($0.x < 16 && dir < 0) || ($0.x > W - 16 && dir > 0) }
                if edge { dir *= -1; raiders = raiders.map { CGPoint(x: $0.x, y: $0.y + 12) } }
                else { raiders = raiders.map { CGPoint(x: $0.x + dir * 8, y: $0.y) } }
                if raiders.contains(where: { $0.y > H - 40 }) { alive = false; RetroAudio.err() }
            }
            var hitBullets = Set<Int>(), hitRaiders = Set<Int>()
            for (bi, b) in bullets.enumerated() {
                for (ri, r) in raiders.enumerated() where !hitRaiders.contains(ri) {
                    if abs(b.x - r.x) < 12 && abs(b.y - r.y) < 10 {
                        hitBullets.insert(bi); hitRaiders.insert(ri); score += 20; RetroAudio.ok()
                    }
                }
            }
            bullets = bullets.enumerated().filter { !hitBullets.contains($0.offset) }.map(\.element)
            raiders = raiders.enumerated().filter { !hitRaiders.contains($0.offset) }.map(\.element)
            if raiders.isEmpty {
                if wave < 10 { wave += 1; spawnWave(); RetroAudio.chime() } else { alive = false }
            }
        }
    }

    private func spawnWave() {
        var list: [CGPoint] = []
        for r in 0..<min(4, 2 + wave / 3) {
            for c in 0..<7 { list.append(CGPoint(x: CGFloat(c)*36 + 34, y: CGFloat(r)*26 + 34)) }
        }
        raiders = list; bullets = []
    }
}

// 6. SOLITAIRE (Tap-to-move Klondike)
struct SolitaireGameView: View {
    struct Card: Identifiable { let id = UUID(); let suit: String; let rank: Int; var up: Bool }
    @Environment(AppStore.self) private var store
    @State private var stock: [Card] = []
    @State private var waste: [Card] = []
    @State private var found: [[Card]] = [[],[],[],[]]
    @State private var cols: [[Card]] = [[],[],[],[],[],[],[]]
    private let suits = ["♠","♥","♦","♣"]
    private let labels = ["","A","2","3","4","5","6","7","8","9","10","J","Q","K"]

    var body: some View {
        let pal = store.activePalette
        VStack(spacing: 12) {
            HStack {
                Text("FOUNDATION: \(found.reduce(0) { $0 + $1.count })/52").font(.lcd(14, bold: true))
                Spacer()
                Button("New Deal") { deal() }.padding(6).border(pal.fg, width: 2)
            }
            HStack(spacing: 8) {
                Button(stock.isEmpty ? "↻" : "[\(stock.count)]") { drawStock() }
                    .frame(width: 58, height: 64).border(pal.fg, width: 2)
                Button(waste.last.map(fmt) ?? "·") { tapWaste() }
                    .frame(width: 58, height: 64).background(pal.surface).border(pal.fg, width: 2)
                Spacer()
                ForEach(0..<4, id: \.self) { i in
                    Text(found[i].last.map(fmt) ?? suits[i])
                        .frame(width: 50, height: 64).background(pal.surface).border(pal.border, width: 2)
                }
            }
            HStack(alignment: .top, spacing: 6) {
                ForEach(0..<7, id: \.self) { ci in
                    VStack(spacing: 4) {
                        ForEach(cols[ci].indices, id: \.self) { ri in
                            let c = cols[ci][ri]
                            Button(c.up ? fmt(c) : "▓") { tapCol(ci, ri) }
                                .font(.lcd(11, bold: true))
                                .frame(maxWidth: .infinity, minHeight: 30)
                                .background(c.up ? pal.surface : pal.fg)
                                .foregroundStyle(c.up ? pal.fg : pal.bg)
                                .border(pal.border, width: 1)
                        }
                    }.frame(maxWidth: .infinity)
                }
            }
        }
        .frame(maxWidth: 600)
        .onAppear { if cols.allSatisfy(\.isEmpty) && stock.isEmpty { deal() } }
    }

    private func isRed(_ s: String) -> Bool { s == "♥" || s == "♦" }
    private func fmt(_ c: Card) -> String { "\(labels[c.rank])\(c.suit)" }

    private func deal() {
        var deck = suits.flatMap { s in (1...13).map { Card(suit: s, rank: $0, up: false) } }.shuffled()
        var newCols: [[Card]] = Array(repeating: [], count: 7)
        for c in 0..<7 {
            for i in 0...c {
                var card = deck.removeLast()
                card.up = i == c
                newCols[c].append(card)
            }
        }
        cols = newCols; stock = deck; waste = []; found = [[],[],[],[]]
    }

    private func drawStock() {
        if let c = stock.popLast() {
            var up = c; up.up = true; waste.append(up)
        } else {
            stock = waste.reversed().map { var c = $0; c.up = false; return c }
            waste = []
        }
        RetroAudio.click()
    }

    private func tapWaste() {
        guard let c = waste.last else { return }
        if autoPlace(c) { waste.removeLast(); RetroAudio.ok() }
    }

    private func tapCol(_ ci: Int, _ ri: Int) {
        let col = cols[ci]
        guard ri == col.count - 1, col[ri].up else { return }
        if autoPlace(col[ri]) {
            cols[ci].removeLast()
            if !cols[ci].isEmpty { cols[ci][cols[ci].count - 1].up = true }
            RetroAudio.ok()
        }
    }

    private func autoPlace(_ c: Card) -> Bool {
        for fi in 0..<4 {
            let f = found[fi]
            if (f.isEmpty && c.rank == 1 && suits[fi] == c.suit) || (f.last?.suit == c.suit && f.last?.rank == c.rank - 1) {
                found[fi].append(c); return true
            }
        }
        for ti in 0..<7 {
            let t = cols[ti]
            if t.isEmpty && c.rank == 13 { cols[ti].append(c); return true }
            if let top = t.last, top.up && isRed(top.suit) != isRed(c.suit) && top.rank == c.rank + 1 {
                cols[ti].append(c); return true
            }
        }
        return false
    }
}

// 7. CHESS (Easy/Med/Hard AI or 2 Players)
struct ChessGameView: View {
    @Environment(AppStore.self) private var store
    @State private var board: [[String]] = []
    @State private var whiteTurn = true
    @State private var sel: (Int, Int)? = nil
    @State private var mode = "medium"
    @State private var status = "White to move"
    private let glyph: [String: String] = ["K":"♔","Q":"♕","R":"♖","B":"♗","N":"♘","P":"♙","k":"♚","q":"♛","r":"♜","b":"♝","n":"♞","p":"♟"]
    private let vals: [String: Int] = ["p":1,"n":3,"b":3,"r":5,"q":9,"k":100]

    var body: some View {
        let pal = store.activePalette
        VStack(spacing: 12) {
            HStack {
                Text(status).font(.lcd(14, bold: true))
                Spacer()
                Picker("Mode", selection: $mode) {
                    Text("AI Easy").tag("easy"); Text("AI Med").tag("medium"); Text("AI Hard").tag("hard"); Text("2P").tag("friend")
                }
                Button("New") { reset() }.padding(6).border(pal.fg, width: 2)
            }
            LazyVGrid(columns: Array(repeating: GridItem(.fixed(42), spacing: 0), count: 8), spacing: 0) {
                ForEach(0..<64, id: \.self) { idx in
                    let r = idx / 8, c = idx % 8
                    let p = board.isEmpty ? "" : board[r][c]
                    let isSel = sel?.0 == r && sel?.1 == c
                    Button { tap(r, c) } label: {
                        Text(glyph[p] ?? "")
                            .font(.system(size: 24))
                            .frame(width: 42, height: 42)
                            .background(isSel ? pal.fg : ((r + c) % 2 == 1 ? pal.surface : pal.bg))
                            .foregroundStyle(isSel ? pal.bg : pal.fg)
                            .border(pal.border, width: 0.5)
                    }
                }
            }.border(pal.fg, width: 3)
        }
        .frame(maxWidth: 380)
        .onAppear { if board.isEmpty { reset() } }
    }

    private func isWhite(_ p: String) -> Bool { !p.isEmpty && p == p.uppercased() }

    private func reset() {
        let start = ["rnbqkbnr","pppppppp","........","........","........","........","PPPPPPPP","RNBQKBNR"]
        board = start.map { $0.map { $0 == "." ? "" : String($0) } }
        whiteTurn = true; sel = nil; status = "White to move"
    }

    private func moves(for b: [[String]], r: Int, c: Int) -> [(Int, Int)] {
        let p = b[r][c]; guard !p.isEmpty else { return [] }
        let w = isWhite(p), t = p.lowercased()
        var out: [(Int, Int)] = []
        func add(_ nr: Int, _ nc: Int) -> Bool {
            guard nr >= 0 && nr < 8 && nc >= 0 && nc < 8 else { return false }
            let tgt = b[nr][nc]
            if tgt.isEmpty { out.append((nr, nc)); return true }
            if isWhite(tgt) != w { out.append((nr, nc)) }
            return false
        }
        switch t {
        case "p":
            let d = w ? -1 : 1, st = w ? 6 : 1
            if r+d >= 0 && r+d < 8 && b[r+d][c].isEmpty {
                out.append((r+d, c))
                if r == st && b[r+d*2][c].isEmpty { out.append((r+d*2, c)) }
            }
            for dc in [-1, 1] {
                let nr = r+d, nc = c+dc
                if nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && !b[nr][nc].isEmpty && isWhite(b[nr][nc]) != w { out.append((nr, nc)) }
            }
        case "n":
            for (dr, dc) in [(-2,-1),(-2,1),(-1,-2),(-1,2),(1,-2),(1,2),(2,-1),(2,1)] { _ = add(r+dr, c+dc) }
        case "k":
            for dr in -1...1 { for dc in -1...1 where dr != 0 || dc != 0 { _ = add(r+dr, c+dc) } }
        default:
            var dirs: [(Int, Int)] = []
            if t == "r" || t == "q" { dirs += [(-1,0),(1,0),(0,-1),(0,1)] }
            if t == "b" || t == "q" { dirs += [(-1,-1),(-1,1),(1,-1),(1,1)] }
            for (dr, dc) in dirs { for k in 1..<8 { if !add(r+dr*k, c+dc*k) { break } } }
        }
        return out
    }

    private func tap(_ r: Int, _ c: Int) {
        if let s = sel, moves(for: board, r: s.0, c: s.1).contains(where: { $0.0 == r && $0.1 == c }) {
            let cap = board[r][c]
            var p = board[s.0][s.1]
            if p == "P" && r == 0 { p = "Q" }
            if p == "p" && r == 7 { p = "q" }
            board[r][c] = p; board[s.0][s.1] = ""; sel = nil; RetroAudio.click()
            if cap.lowercased() == "k" { status = whiteTurn ? "White wins!" : "Black wins!"; RetroAudio.chime(); return }
            whiteTurn.toggle()
            status = whiteTurn ? "White to move" : "Black thinking…"
            if !whiteTurn && mode != "friend" {
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.25) { aiMove() }
            }
            return
        }
        let p = board[r][c]
        if !p.isEmpty && (isWhite(p) == whiteTurn) { sel = (r, c) } else { sel = nil }
    }

    private func aiMove() {
        var all: [(Int,Int,Int,Int,Int)] = []
        for r in 0..<8 { for c in 0..<8 where !board[r][c].isEmpty && !isWhite(board[r][c]) {
            for (dr, dc) in moves(for: board, r: r, c: c) {
                let sc = vals[board[dr][dc].lowercased()] ?? 0
                all.append((r, c, dr, dc, sc))
            }
        } }
        guard let pick = (mode == "easy" ? all.randomElement() : all.max(by: { $0.4 < $1.4 })) else {
            status = "White wins!"; return
        }
        board[pick.2][pick.3] = board[pick.0][pick.1]; board[pick.0][pick.1] = ""
        whiteTurn = true; status = "White to move"; RetroAudio.click()
    }
}

// 8. CHECKERS
struct CheckersGameView: View {
    @Environment(AppStore.self) private var store
    @State private var board: [[String]] = []
    @State private var turn = "w"
    @State private var sel: (Int, Int)? = nil
    @State private var status = "White to move"

    var body: some View {
        let pal = store.activePalette
        VStack(spacing: 12) {
            HStack {
                Text(status).font(.lcd(14, bold: true))
                Spacer()
                Button("New") { reset() }.padding(6).border(pal.fg, width: 2)
            }
            LazyVGrid(columns: Array(repeating: GridItem(.fixed(42), spacing: 0), count: 8), spacing: 0) {
                ForEach(0..<64, id: \.self) { idx in
                    let r = idx / 8, c = idx % 8
                    let p = board.isEmpty ? "" : board[r][c]
                    let isSel = sel?.0 == r && sel?.1 == c
                    let g = p == "w" ? "○" : (p == "W" ? "◎" : (p == "b" ? "●" : (p == "B" ? "◉" : "")))
                    Button { tap(r, c) } label: {
                        Text(g).font(.system(size: 22))
                            .frame(width: 42, height: 42)
                            .background(isSel ? pal.fg : ((r+c)%2 == 1 ? pal.surface : pal.bg))
                            .foregroundStyle(isSel ? pal.bg : pal.fg)
                            .border(pal.border, width: 0.5)
                    }
                }
            }.border(pal.fg, width: 3)
        }
        .frame(maxWidth: 380)
        .onAppear { if board.isEmpty { reset() } }
    }

    private func reset() {
        board = (0..<8).map { r in (0..<8).map { c in
            guard (r + c) % 2 == 1 else { return "" }
            return r < 3 ? "b" : (r > 4 ? "w" : "")
        } }
        turn = "w"; sel = nil; status = "White to move"
    }

    private func legalMoves(_ t: String) -> [(Int,Int,Int,Int,Int?,Int?)] {
        var jumps: [(Int,Int,Int,Int,Int?,Int?)] = [], steps: [(Int,Int,Int,Int,Int?,Int?)] = []
        for r in 0..<8 { for c in 0..<8 where board[r][c].lowercased() == t {
            let p = board[r][c]
            let dirs = p == "w" ? [(-1,-1),(-1,1)] : (p == "b" ? [(1,-1),(1,1)] : [(-1,-1),(-1,1),(1,-1),(1,1)])
            for (dr, dc) in dirs {
                let nr = r+dr, nc = c+dc
                guard nr >= 0 && nr < 8 && nc >= 0 && nc < 8 else { continue }
                if board[nr][nc].isEmpty { steps.append((r,c,nr,nc,nil,nil)) }
                else if board[nr][nc].lowercased() != t {
                    let jr = r+dr*2, jc = c+dc*2
                    if jr >= 0 && jr < 8 && jc >= 0 && jc < 8 && board[jr][jc].isEmpty { jumps.append((r,c,jr,jc,nr,nc)) }
                }
            }
        } }
        return jumps.isEmpty ? steps : jumps
    }

    private func tap(_ r: Int, _ c: Int) {
        if let s = sel, let mv = legalMoves(turn).first(where: { $0.0 == s.0 && $0.1 == s.1 && $0.2 == r && $0.3 == c }) {
            var p = board[mv.0][mv.1]; board[mv.0][mv.1] = ""
            if let jr = mv.4, let jc = mv.5 { board[jr][jc] = "" }
            if p == "w" && mv.2 == 0 { p = "W" }
            if p == "b" && mv.2 == 7 { p = "B" }
            board[mv.2][mv.3] = p; sel = nil; turn = turn == "w" ? "b" : "w"
            status = turn == "w" ? "White to move" : "Black to move"; RetroAudio.click()
            if turn == "b" {
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.25) {
                    if let ai = legalMoves("b").randomElement() {
                        var ap = board[ai.0][ai.1]; board[ai.0][ai.1] = ""
                        if let jr = ai.4, let jc = ai.5 { board[jr][jc] = "" }
                        if ap == "b" && ai.2 == 7 { ap = "B" }
                        board[ai.2][ai.3] = ap; turn = "w"; status = "White to move"
                    } else { status = "White wins!" }
                }
            }
            return
        }
        if board[r][c].lowercased() == turn { sel = (r, c) }
    }
}

// 9. SUDOKU (4 levels, notes + undo, no lives/hints)
struct SudokuGameView: View {
    @Environment(AppStore.self) private var store
    @State private var grid: [Int] = Array(repeating: 0, count: 81)
    @State private var fixed: [Bool] = Array(repeating: false, count: 81)
    @State private var notes: [[Int]] = Array(repeating: [], count: 81)
    @State private var history: [([Int], [[Int]])] = []
    @State private var level = "easy"
    @State private var noteMode = false
    @State private var sel = 0
    private let base = Array("534678912672195348198342567859761423426853791713924856961537284287419635345286179").compactMap { Int(String($0)) }

    var body: some View {
        let pal = store.activePalette
        VStack(spacing: 10) {
            HStack {
                Picker("Level", selection: $level) {
                    Text("EASY").tag("easy"); Text("MED").tag("medium"); Text("HARD").tag("hard"); Text("EXPERT").tag("expert")
                }.onChange(of: level) { _, _ in newPuzzle() }
                Button(noteMode ? "Notes: ON" : "Notes: OFF") { noteMode.toggle() }
                    .padding(6).background(noteMode ? pal.fg : pal.bg).foregroundStyle(noteMode ? pal.bg : pal.fg).border(pal.fg, width: 2)
                Button("Undo") {
                    if let prev = history.popLast() { grid = prev.0; notes = prev.1 }
                }.padding(6).border(pal.fg, width: 2)
                Button("New") { newPuzzle() }.padding(6).border(pal.fg, width: 2)
            }
            LazyVGrid(columns: Array(repeating: GridItem(.fixed(36), spacing: 0), count: 9), spacing: 0) {
                ForEach(0..<81, id: \.self) { i in
                    let isSel = i == sel
                    Button { sel = i } label: {
                        Text(grid[i] > 0 ? "\(grid[i])" : notes[i].map(String.init).joined())
                            .font(.lcd(grid[i] > 0 ? 16 : 8, bold: fixed[i]))
                            .frame(width: 36, height: 36)
                            .background(isSel ? pal.fg : pal.surface)
                            .foregroundStyle(isSel ? pal.bg : pal.fg)
                            .border(pal.border, width: 0.7)
                    }
                }
            }.border(pal.fg, width: 3)
            HStack(spacing: 4) {
                ForEach(1...9, id: \.self) { n in
                    Button("\(n)") { input(n) }.font(.lcd(14, bold: true)).frame(width: 34, height: 38).border(pal.fg, width: 2)
                }
                Button("CLR") { input(0) }.font(.lcd(11, bold: true)).frame(width: 38, height: 38).border(pal.fg, width: 2)
            }
            Text("No lives, no hints — take your time.").font(.lcd(11)).foregroundStyle(pal.fgSoft)
        }
        .onAppear { if fixed.allSatisfy({ !$0 }) { newPuzzle() } }
    }

    private func newPuzzle() {
        let perm = (1...9).shuffled()
        var g = base.map { perm[$0 - 1] }
        var f = Array(repeating: true, count: 81)
        let holes = ["easy": 32, "medium": 42, "hard": 50, "expert": 56][level] ?? 32
        for i in (0..<81).shuffled().prefix(holes) { g[i] = 0; f[i] = false }
        grid = g; fixed = f; notes = Array(repeating: [], count: 81); history = []
        sel = f.firstIndex(of: false) ?? 0
    }

    private func input(_ n: Int) {
        guard !fixed[sel] else { return }
        history.append((grid, notes))
        if noteMode && n > 0 {
            grid[sel] = 0
            if let idx = notes[sel].firstIndex(of: n) { notes[sel].remove(at: idx) }
            else { notes[sel].append(n); notes[sel].sort() }
        } else {
            grid[sel] = n; notes[sel] = []
        }
        RetroAudio.click()
    }
}

// 10. STACK (Falling blocks, speeds up every 10 lines)
struct StackGameView: View {
    @Environment(AppStore.self) private var store
    @State private var grid: [[Int]] = Array(repeating: Array(repeating: 0, count: 10), count: 20)
    @State private var cur: [[Int]] = [[1,1,1,1]]
    @State private var cx = 3
    @State private var cy = 0
    @State private var score = 0
    @State private var lines = 0
    @State private var alive = true
    private let shapes: [[[Int]]] = [
        [[1,1,1,1]], [[1,1],[1,1]], [[0,1,0],[1,1,1]],
        [[1,0,0],[1,1,1]], [[0,0,1],[1,1,1]], [[1,1,0],[0,1,1]], [[0,1,1],[1,1,0]]
    ]
    private let cols = 10, rows = 20, sz: CGFloat = 17
    private let tick = Timer.publish(every: 0.45, on: .main, in: .common).autoconnect()

    var body: some View {
        let pal = store.activePalette
        VStack(spacing: 12) {
            HStack(spacing: 14) {
                Text("SCORE \(score)").font(.lcd(14, bold: true))
                Text("LINES \(lines)").font(.lcd(14, bold: true))
                Text("LVL \(1 + lines / 10)").font(.lcd(14, bold: true))
                Button("Restart") {
                    grid = Array(repeating: Array(repeating: 0, count: cols), count: rows)
                    score = 0; lines = 0; alive = true; spawn()
                }.padding(6).border(pal.fg, width: 2)
            }
            Canvas { ctx, size in
                ctx.fill(Path(CGRect(origin: .zero, size: size)), with: .color(pal.bg))
                for r in 0..<rows { for c in 0..<cols where grid[r][c] == 1 {
                    ctx.fill(Path(CGRect(x: CGFloat(c)*sz+1, y: CGFloat(r)*sz+1, width: sz-2, height: sz-2)), with: .color(pal.fg))
                } }
                for r in 0..<cur.count { for c in 0..<cur[r].count where cur[r][c] == 1 {
                    ctx.fill(Path(CGRect(x: CGFloat(cx+c)*sz+1, y: CGFloat(cy+r)*sz+1, width: sz-2, height: sz-2)), with: .color(pal.fg))
                } }
            }.frame(width: CGFloat(cols)*sz, height: CGFloat(rows)*sz).border(pal.fg, width: 3)
            HStack(spacing: 10) {
                Button("◀") { if !collides(cur, cx-1, cy) { cx -= 1 } }.font(.lcd(18, bold: true)).padding(10).border(pal.fg, width: 2)
                Button("↻") { rotate() }.font(.lcd(18, bold: true)).padding(10).border(pal.fg, width: 2)
                Button("▼") { stepDown() }.font(.lcd(18, bold: true)).padding(10).border(pal.fg, width: 2)
                Button("▶") { if !collides(cur, cx+1, cy) { cx += 1 } }.font(.lcd(18, bold: true)).padding(10).border(pal.fg, width: 2)
            }
        }
        .onReceive(tick) { _ in stepDown() }
    }

    private func collides(_ m: [[Int]], _ ox: Int, _ oy: Int) -> Bool {
        for r in 0..<m.count { for c in 0..<m[r].count where m[r][c] == 1 {
            let nx = ox + c, ny = oy + r
            if nx < 0 || nx >= cols || ny >= rows || (ny >= 0 && grid[ny][nx] == 1) { return true }
        } }
        return false
    }

    private func rotate() {
        let rot = (0..<cur[0].count).map { i in (0..<cur.count).reversed().map { cur[$0][i] } }
        if !collides(rot, cx, cy) { cur = rot }
    }

    private func spawn() {
        cur = shapes.randomElement() ?? [[1,1,1,1]]
        cx = (cols - cur[0].count) / 2; cy = 0
        if collides(cur, cx, cy) { alive = false; RetroAudio.err() }
    }

    private func stepDown() {
        guard alive else { return }
        if !collides(cur, cx, cy + 1) { cy += 1; return }
        for r in 0..<cur.count { for c in 0..<cur[r].count where cur[r][c] == 1 && cy+r >= 0 {
            grid[cy+r][cx+c] = 1
        } }
        var cleared = 0
        grid = grid.filter { row in
            if row.allSatisfy({ $0 == 1 }) { cleared += 1; return false }
            return true
        }
        while grid.count < rows { grid.insert(Array(repeating: 0, count: cols), at: 0) }
        if cleared > 0 {
            lines += cleared; score += cleared * cleared * 100; RetroAudio.ok()
            if score > (store.highScores["stack"] ?? 0) { store.highScores["stack"] = score }
        }
        spawn()
    }
}
