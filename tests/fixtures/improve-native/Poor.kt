package com.example.settings

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

// A settings row with the usual problems: odd sizes, dp text, literal colours, small unlabelled targets.
@Composable
fun SettingsRow(onClose: () -> Unit) {
    Column(modifier = Modifier.padding(13.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text(
            text = "Notifications",
            fontSize = 15.sp,
            color = Color(0xFF9E9E9E),
            modifier = Modifier.background(Color(0xFFFFFFFF)),
        )
        Text("Fine print", fontSize = with(LocalDensity.current) { 12.dp.toSp() })
        IconButton(onClick = onClose, modifier = Modifier.size(32.dp)) {
            Icon(Icons.Filled.Close, contentDescription = null)
        }
        Box(
            Modifier
                .size(20.dp)
                .clickable { onClose() }
        ) {
            Icon(Icons.Filled.Close, null)
        }
    }
}
