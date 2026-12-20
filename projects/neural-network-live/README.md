# Neural Network, Live · 1.0

[Deutsch](https://sebastienspiess.ch/commissions/neural-network-lab/?lang=de) · [English](https://sebastienspiess.ch/commissions/neural-network-lab/?lang=en)

## Reproduzierbarer Lernversuch

Ein kleines Netz lernt im Browser aus synthetischen Punkten. Wähle XOR, 8 % falsche Klassenlabels und Lernrate 0,04. Mit «2 und 6 Neuronen vergleichen» starten beide Modelle neu. Die 170 Trainingsbeispiele und 80 Validierungsbeispiele sind identisch. Die 120 Testbeispiele bleiben bis zur Auswertung getrennt. Die Pfeiltasten bewegen die Eingabe. In der Fehlermatrix lässt sich jede besetzte Zelle untersuchen.

## Reproduction and interpretation

The classifier uses two inputs, one tanh layer, a sigmoid output, binary cross entropy and sample-wise gradient descent. Sample generation and shuffling use a seeded generator starting at 1931. Initial weights depend on width. A width comparison resets both models, runs 20 epochs per model and leaves the wider network selected.

| Reference run | Validation accuracy | Validation loss |
|---|---:|---:|
| Two units | 82.5% | 0.4962 |
| Six units | 83.75% | 0.4631 |

Before each comparison, central differences at (0.43, −0.31) with label 1 check all parameter derivatives against the training step. Step size is 1e-5 and tolerance is 1e-6. The largest observed absolute difference in these reference runs was below 2e-11. This numerical check exercises one input per model. It does not establish correctness for all inputs.

The final panel reports the confusion matrix, lower-right subgroup accuracy and Brier score. Repeated model selection using test results compromises their independence. A single synthetic run cannot rank architectures for real applications.

[Backpropagation](https://doi.org/10.1038/323533a0) · [Feedforward networks](https://www.deeplearningbook.org/contents/mlp.html)
