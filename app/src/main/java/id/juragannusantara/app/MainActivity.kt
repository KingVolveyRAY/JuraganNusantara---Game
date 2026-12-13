package id.juragannusantara.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import id.juragannusantara.app.engine.JuraganViewModel
import id.juragannusantara.app.ui.JuraganApp

class MainActivity : ComponentActivity() {
    private val viewModel: JuraganViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            JuraganApp(viewModel = viewModel)
        }
    }
}
