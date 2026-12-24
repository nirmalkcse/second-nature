# The same movement in SwiftUI, Compose and Flutter

*Springs with the names and numbers of the web files, and one picture carried from a card to its page. To paste and adapt. Nothing here has been compiled: the interfaces were checked against each platform's documentation on 22 December 2026, and every block is marked.*

## Contents

1. The springs
2. SwiftUI
3. Compose
4. Flutter
5. Checks

## 1. The springs

A duration is how long the movement looks, in seconds. A bounce is how far it passes its place: 0 none, 0.15 a little, 0.3 plainly. Android asks for damping and stiffness, so they are worked out here: damping ratio = 1 - bounce, stiffness = (2π / duration)².

| Name | Duration | Bounce | Compose damping, stiffness | For |
|---|---|---|---|---|
| micro | 0.2 | 0 | 1, 987 | a press let go, a switch |
| swift | 0.3 | 0 | 1, 438.6 | menus, tabs, a row closing up |
| smooth | 0.5 | 0 | 1, 157.9 | a card opening, a sheet |
| snappy | 0.5 | 0.15 | 0.85, 157.9 | something small that lands |
| release | 0.4 | 0.2 | 0.8, 246.7 | let go after a drag, with the speed of the hand |

SwiftUI and Flutter take duration and bounce as they are. All three keep the speed when a new goal arrives, so never wait for one movement to end before the next begins.

**When not to.** A screen that the platform opens itself (a pushed page, a sheet, the back gesture) already has its own movement, and people know it. Use these for what is yours.

## 2. SwiftUI

`assets/SecondNature.swift` has these as `.snMicro`, `.snSwift`, `.snSmooth`, `.snSnappy` and `.snRelease`. Without that file:

```swift
/* untested */
import SwiftUI

extension Animation {
    static let cardOpen = Animation.spring(duration: 0.5, bounce: 0)
    static let released = Animation.spring(duration: 0.4, bounce: 0.2)
}

struct Shelf: View {
    let items: [Packet]                       // Packet: Identifiable, with image and title
    @State private var open: Packet?
    @Namespace private var space
    @Environment(\.accessibilityReduceMotion) private var calm

    var body: some View {
        ZStack {
            ScrollView {
                LazyVGrid(columns: [GridItem(.adaptive(minimum: 150), spacing: 20)], spacing: 28) {
                    ForEach(items) { item in
                        Button { show(item) } label: {
                            VStack(alignment: .leading, spacing: 8) {
                                // One owner at a time: the card gives the picture up while the page has it.
                                if open?.id == item.id { Color.clear.aspectRatio(0.8, contentMode: .fit) }
                                else { picture(item) }
                                Text(item.title).font(.headline)
                            }
                        }
                        .buttonStyle(.plain)
                    }
                }
                .padding()
            }
            .accessibilityHidden(open != nil)

            if let item = open {
                VStack(alignment: .leading, spacing: 20) {
                    picture(item)
                    Text(item.title).font(.largeTitle.bold())
                    Button("Close") { show(nil) }
                }
                .padding()
                .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
                .background(.background)
                .transition(.opacity)
                .accessibilityAddTraits(.isModal)
                .accessibilityAction(.escape) { show(nil) }
            }
        }
    }

    @ViewBuilder private func picture(_ item: Packet) -> some View {
        let shape = RoundedRectangle(cornerRadius: 14, style: .continuous)
        let image = Image(item.image).resizable().aspectRatio(0.8, contentMode: .fit).clipShape(shape)
        if calm { image } else { image.matchedGeometryEffect(id: item.id, in: space) }
    }

    private func show(_ item: Packet?) {
        withAnimation(calm ? .easeOut(duration: 0.16) : .cardOpen) { open = item }
    }
}
```

With reduced motion the picture is not matched, so the page fades in where it is. For a pushed page, the system has its own form of this, which people can also drag back (iOS 18 and later):

```swift
/* untested */
NavigationLink { Detail(item).navigationTransition(.zoom(sourceID: item.id, in: space)) }
label: { Card(item).matchedTransitionSource(id: item.id, in: space) }
```

## 3. Compose

Shared transitions are stable since Compose Animation 1.10 (December 2025); 1.13.1 is current.

```kotlin
/* untested */
object Springs {
    fun <T> of(duration: Float, bounce: Float = 0f): SpringSpec<T> {
        val w = (2 * Math.PI / duration).toFloat()
        return spring(dampingRatio = 1f - bounce, stiffness = w * w)
    }
    fun <T> micro() = of<T>(0.2f)
    fun <T> swift() = of<T>(0.3f)
    fun <T> smooth() = of<T>(0.5f)
    fun <T> snappy() = of<T>(0.5f, 0.15f)
    fun <T> release() = of<T>(0.4f, 0.2f)
}

@Composable
fun Shelf(items: List<Packet>) {
    var openId by rememberSaveable { mutableStateOf<String?>(null) }
    BackHandler(enabled = openId != null) { openId = null }
    val grid = rememberLazyGridState()                    // outside, so the list is where it was on the way back

    SharedTransitionLayout {
        AnimatedContent(
            targetState = openId,
            transitionSpec = { fadeIn(Springs.swift()) togetherWith fadeOut(Springs.micro()) },
            label = "shelf",
        ) { id ->
            val page = this@AnimatedContent
            @Composable fun Picture(item: Packet, modifier: Modifier) = Image(
                painter = painterResource(item.image),
                contentDescription = null,                // the title beside it says what it is
                contentScale = ContentScale.Crop,
                modifier = modifier
                    .sharedElement(
                        rememberSharedContentState(key = "picture-${item.id}"),
                        animatedVisibilityScope = page,
                        boundsTransform = { _, _ -> Springs.smooth() },
                    )
                    .aspectRatio(0.8f)                    // sizes go after sharedElement, in the same order on both sides
                    .clip(RoundedCornerShape(14.dp)),
            )
            val item = items.find { it.id == id }
            if (item == null) {
                LazyVerticalGrid(GridCells.Adaptive(150.dp), state = grid, contentPadding = PaddingValues(20.dp)) {
                    items(items, key = { it.id }) {
                        Column(Modifier.clickable { openId = it.id }.padding(8.dp)) {
                            Picture(it, Modifier.fillMaxWidth())
                            Text(it.title, style = MaterialTheme.typography.titleMedium)
                        }
                    }
                }
            } else {
                Column(Modifier.fillMaxSize().padding(20.dp)) {
                    Picture(item, Modifier.fillMaxWidth())
                    Text(item.title, style = MaterialTheme.typography.headlineLarge)
                    Button(onClick = { openId = null }) { Text("Close") }
                }
            }
        }
    }
}
```

When someone has turned animations off in the system settings, Compose is given a time scale of nought and goes straight to the end (reported): try it on a device. `ContentScale` is not animated, so keep one crop and one shape on both sides, or use `sharedBounds`.

## 4. Flutter

`Hero` follows the route it belongs to. Give the route the spring, and give `Hero` a linear curve, because it would otherwise lay its own curve over the spring.

```dart
/* untested */
import 'package:flutter/material.dart';
import 'package:flutter/physics.dart';

abstract final class Springs {
  static SpringDescription of(int ms, [double bounce = 0]) =>
      SpringDescription.withDurationAndBounce(duration: Duration(milliseconds: ms), bounce: bounce);
  static final micro = of(200), swift = of(300), smooth = of(500), snappy = of(500, 0.15), release = of(400, 0.2);
}

/// A page that arrives on a spring. Turned back halfway, it turns from where it is.
class SpringRoute<T> extends PageRouteBuilder<T> {
  SpringRoute({required WidgetBuilder builder, required this.calm})
      : super(
          pageBuilder: (context, _, _) => builder(context),
          transitionsBuilder: (_, animation, _, child) => FadeTransition(opacity: animation, child: child),
          transitionDuration: const Duration(milliseconds: 160),       // used when calm; the spring has its own time
          reverseTransitionDuration: const Duration(milliseconds: 160),
        );
  final bool calm;

  // Keep bounce at 0 here: a route's value has to stay between 0 and 1.
  @override
  Simulation? createSimulation({required bool forward}) =>
      calm ? null : SpringSimulation(Springs.smooth, controller!.value, forward ? 1 : 0, 0);
}

class PacketPicture extends StatelessWidget {
  const PacketPicture(this.item, {super.key});
  final Packet item;

  @override
  Widget build(BuildContext context) {
    final picture = ClipRRect(
      borderRadius: BorderRadius.circular(14),
      child: AspectRatio(aspectRatio: 0.8, child: Image.asset(item.image, fit: BoxFit.cover, excludeFromSemantics: true)),
    );
    // HeroMode off: nothing travels, the page only fades.
    return HeroMode(
      enabled: !MediaQuery.disableAnimationsOf(context),
      child: Hero(tag: 'picture-${item.id}', curve: Curves.linear, child: picture),
    );
  }
}

void openPacket(BuildContext context, Packet item) => Navigator.of(context).push(
      SpringRoute(calm: MediaQuery.disableAnimationsOf(context), builder: (_) => PacketPage(item)),
    );
```

`PacketPage` uses `PacketPicture(item)` too: the same tag on both pages is what joins them. A hero flies on an arc under Material; for a straight line pass `createRectTween: (a, b) => RectTween(begin: a, end: b)`.

## 5. Checks

- [ ] Compiled and run on a device, in a release build. Debug builds stutter and prove nothing.
- [ ] Opened, and turned back halfway: it goes back from where it is, with no jump.
- [ ] On the way back the list is where it was, and the picture lands in its own place.
- [ ] Reduce Motion (iOS), Remove animations (Android): nothing travels, the page still changes.
- [ ] The picture has one crop and one corner radius on both sides.
- [ ] With a screen reader on, focus goes to the page and comes back to the card.
