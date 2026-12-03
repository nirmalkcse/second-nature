package com.example.settings

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

val Brand = Color(0xFF1F6FEB)

private val LightColors = lightColorScheme(primary = Brand, surface = Color(0xFFFAFAFA))

val AppTypography = Typography(bodyLarge = TextStyle(fontSize = 17.sp))

// The same row from the theme: type roles, colour roles, 48 dp targets, labelled icons.
@Composable
fun SettingsRow(onClose: () -> Unit) {
    Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text(
            text = "Notifications",
            style = MaterialTheme.typography.titleMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        IconButton(onClick = onClose) {
            Icon(Icons.Filled.Close, contentDescription = stringResource(R.string.close))
        }
        Row(
            Modifier
                .clickable { onClose() }
                .minimumInteractiveComponentSize()
        ) {
            Icon(Icons.Filled.Close, contentDescription = null)
            Text("Close", style = MaterialTheme.typography.labelLarge)
        }
    }
}
