<!-- title: When the range equals the kernel
subtitle: ISI 2020, PMA 2. The condition looks strange, and that is the trick.
published: 2026-12-17T04:27:37.317Z
updated: 2026-12-17T04:38:13.437Z -->

# When the range equals the kernel

The condition looks strange, and that is the trick. $\operatorname{Range}(T)=\operatorname{Ker}(T)$: the kernel is a piece of the domain and the range is a piece of the codomain, so how can they be equal? Because here the domain and the codomain are the same space $V$. Both are pieces of one space, and the equality makes sense.

Here is the problem.

> Let $V$ be a finite dimensional real vector space, and let $T : V \to V$ be a linear map such that $\mathrm{Range}(T) = \mathrm{Ker}(T)$. Which of the following statements is not necessarily true?
>
> (a) $T = 0$.
>
> (b) $T^2 = 0$.
>
> (c) $0$ is an eigenvalue of $T$.
>
> (d) All eigenvalues of $T$ are equal to $0$.

## Chain of thought

So I drew it. $V$ on the left, $V$ on the right, and $T$ carrying the left to the right. The kernel sits on the left and is sent to $0$. The range sits on the right and is everything $T$ produces. The hypothesis says that what $T$ produces is exactly what $T$ kills. Then what happens if I apply $T$ once more? Take any $v$. Then $Tv$ is in the range, which is the kernel, so $T(Tv)=0$. That is $T^2=0$, on every vector. This is the core idea. (You could also find it by writing the two sets down, $\{v:Tv=0\}$ and $\{Tv:v\in V\}$, and asking what it means for them to be equal.)

Now the question that decides the problem: does $T^2=0$ force $T=0$? Try the smallest case. Which $2\times 2$ matrices square to zero? A strictly upper triangular one,
$$T=\begin{pmatrix}0&1\\0&0\end{pmatrix},\qquad T(x,y)=(y,0).$$
Its range is the line spanned by $e_1$, and so is its kernel. The hypothesis holds, $T\ne 0$, and so "$T=0$" is not necessarily true.

What about the eigenvalues? If $Tv=\lambda v$ with $v\ne 0$, then $0=T^2v=\lambda^2 v$, so $\lambda=0$. This is Cayley–Hamilton in disguise: $T$ satisfies the polynomial $\lambda^2$, so every eigenvalue is a root of it. And $0$ really is an eigenvalue when $V\ne\{0\}$: if $\operatorname{Ker}T=\{0\}$ then the range is $\{0\}$ too, so $T=0$ and $\operatorname{Ker}T=V\ne\{0\}$, a contradiction.

## Is that all the hypothesis says?

One more question, which the problem never asks: what does $\operatorname{Range}=\operatorname{Ker}$ say about $\dim V$? By rank–nullity, $\dim V=\dim\operatorname{Ker}T+\dim\operatorname{Range}T=2\dim\operatorname{Ker}T$. So $\dim V$ must be even, and no such $T$ exists on a $3$-dimensional space. Conversely, for every $k$ the block matrix $\begin{pmatrix}0&I_k\\0&0\end{pmatrix}$ on $\mathbb R^{2k}$ has range and kernel both equal to the span of $e_1,\dots,e_k$. I leave the check to you.

The matrices to go and meet are the nilpotent ones, $T^k=0$ for some $k$, whose eigenvalues are all zero. The strictly triangular matrices are the model example, and Schur's theorem says every complex square matrix is triangular in a suitable orthonormal basis.

## The solution, written out

Let $v\in V$. Then $Tv\in\operatorname{Range}(T)=\operatorname{Ker}(T)$, so $T(Tv)=0$. Hence $T^2=0$: statement (b) holds.

If $Tv=\lambda v$ with $v\ne0$, then $0=T^2v=\lambda^2v$, so $\lambda=0$: statement (d) holds.

If $V\ne\{0\}$, then $\operatorname{Ker}T\ne\{0\}$: otherwise $\operatorname{Range}T=\operatorname{Ker}T=\{0\}$, so $T=0$ and $\operatorname{Ker}T=V\ne\{0\}$, a contradiction. A non-zero vector in the kernel is an eigenvector for $0$: statement (c) holds.

Statement (a) is not forced. For $T=\begin{pmatrix}0&1\\0&0\end{pmatrix}$ on $\mathbb R^2$, $T(x,y)=(y,0)$, so $\operatorname{Range}T=\operatorname{span}(e_1)=\operatorname{Ker}T$, yet $T\ne0$.

Answer: (a).

If you want to practise this idea, try this problem and its relatives on [srijitmath.com](https://srijitmath.com/problems/la-24/).

*Srijit Mukherjee, PhD*
